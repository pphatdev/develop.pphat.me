/**
 * A fluid simulation that follows the cursor, behind the hero: moving the pointer blooms
 * coloured dye that swirls and fades. Adapted from the Shadcn Space hero-01 block's fluid
 * cursor, for this page's dark theme and without the motion package.
 *
 * Client-only WebGL2 (with float colour buffers); the server, browsers without it and
 * prefers-reduced-motion get the bare, empty canvas. The canvas never takes the pointer, and
 * the loop stops after IDLE_STOP_MS without movement, so a still page costs nothing.
 */

import { useEffect, useRef } from 'react';

const SIM_SIZE = 128;
const DYE_SIZE = 512;
const SPLAT_RADIUS = 0.12;
const SPLAT_FORCE = 6000;
const CURL = 3;
const DENSITY_DISSIPATION = 4;
const VELOCITY_DISSIPATION = 2;
const PRESSURE_ITERATIONS = 16;
const DYE_INTENSITY = 0.14;
const IDLE_STOP_MS = 4000;
/** Seconds each colour is used before blending into the next one. */
const COLOR_SECONDS = 2;

const VERTEX = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
uniform vec2 texelSize;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 outColor;
`;

const SPLAT = `${HEAD}
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main() {
  vec2 p = vUv - point;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  outColor = vec4(texture(uTarget, vUv).xyz + splat, 1.0);
}`;

const ADVECTION = `${HEAD}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  vec4 result = texture(uSource, coord);
  outColor = result / (1.0 + dissipation * dt);
}`;

const DIVERGENCE = `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  outColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`;

const CURL_SHADER = `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  outColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`;

const VORTICITY = `${HEAD}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main() {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy + force * dt;
  outColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
}`;

const PRESSURE = `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  outColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
}`;

const GRADIENT = `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  outColor = vec4(velocity, 0.0, 1.0);
}`;

const DISPLAY = `${HEAD}
uniform sampler2D uTexture;
void main() {
  vec3 c = clamp(texture(uTexture, vUv).rgb, 0.0, 1.0);
  float a = max(c.r, max(c.g, c.b));
  outColor = vec4(c * 0.6, a * 0.6);
}`;

type Target = { texture: WebGLTexture; fbo: WebGLFramebuffer; width: number; height: number };
type DoubleTarget = { read: Target; write: Target; swap: () => void };
type Program = { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation | null> };
type Rgb = [number, number, number];

/** `colors` are the dye colours, as hex (#rrggbb), blended in turn over time. */
export default function FluidCursor({ colors, className }: { colors: string[]; className?: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const colorsRef = useRef(colors);
    colorsRef.current = colors;

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
        if (!context || context.isContextLost() || !context.getExtension('EXT_color_buffer_float')) return;
        const gl: WebGL2RenderingContext = context;
        gl.getExtension('OES_texture_float_linear');

        const compile = (type: number, source: string) => {
            const shader = gl.createShader(type)!;
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            return shader;
        };
        const vertex = compile(gl.VERTEX_SHADER, VERTEX);
        const makeProgram = (fragment: string): Program => {
            const program = gl.createProgram()!;
            gl.attachShader(program, vertex);
            gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
            gl.bindAttribLocation(program, 0, 'aPosition');
            gl.linkProgram(program);
            const uniforms: Program['uniforms'] = {};
            const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
            for (let i = 0; i < count; i++) {
                const name = gl.getActiveUniform(program, i)!.name;
                uniforms[name] = gl.getUniformLocation(program, name);
            }
            return { program, uniforms };
        };

        const splatProgram = makeProgram(SPLAT);
        const advectionProgram = makeProgram(ADVECTION);
        const divergenceProgram = makeProgram(DIVERGENCE);
        const curlProgram = makeProgram(CURL_SHADER);
        const vorticityProgram = makeProgram(VORTICITY);
        const pressureProgram = makeProgram(PRESSURE);
        const gradientProgram = makeProgram(GRADIENT);
        const displayProgram = makeProgram(DISPLAY);

        // Full-screen quad
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(0);

        const blit = (target: Target | null) => {
            if (target) {
                gl.viewport(0, 0, target.width, target.height);
                gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
            } else {
                gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
                gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            }
            gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
        };

        const createTarget = (width: number, height: number, internal: number, format: number): Target => {
            gl.activeTexture(gl.TEXTURE0);
            const texture = gl.createTexture()!;
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texImage2D(gl.TEXTURE_2D, 0, internal, width, height, 0, format, gl.HALF_FLOAT, null);
            const fbo = gl.createFramebuffer()!;
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
            gl.viewport(0, 0, width, height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            return { texture, fbo, width, height };
        };

        const createDouble = (width: number, height: number, internal: number, format: number): DoubleTarget => {
            const pair: DoubleTarget = {
                read: createTarget(width, height, internal, format),
                write: createTarget(width, height, internal, format),
                swap() {
                    const temp = pair.read;
                    pair.read = pair.write;
                    pair.write = temp;
                },
            };
            return pair;
        };

        const size = (resolution: number) => {
            const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
            return aspect >= 1
                ? { width: Math.round(resolution * aspect), height: resolution }
                : { width: resolution, height: Math.round(resolution / aspect) };
        };

        let velocity: DoubleTarget | undefined;
        let dye!: DoubleTarget;
        let pressure!: DoubleTarget;
        let divergence!: Target;
        let curl!: Target;

        const init = () => {
            const sim = size(SIM_SIZE);
            const dyeSize = size(DYE_SIZE);
            velocity = createDouble(sim.width, sim.height, gl.RG16F, gl.RG);
            pressure = createDouble(sim.width, sim.height, gl.R16F, gl.RED);
            divergence = createTarget(sim.width, sim.height, gl.R16F, gl.RED);
            curl = createTarget(sim.width, sim.height, gl.R16F, gl.RED);
            dye = createDouble(dyeSize.width, dyeSize.height, gl.RGBA16F, gl.RGBA);
        };

        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
            const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
            if (canvas.width === width && canvas.height === height && velocity) return;
            canvas.width = width;
            canvas.height = height;
            init();
        };

        const use = (program: Program) => {
            gl.useProgram(program.program);
            return program.uniforms;
        };

        const bind = (uniform: WebGLUniformLocation | null, target: Target, unit: number) => {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, target.texture);
            gl.uniform1i(uniform, unit);
        };

        const toRgb = (hex: string): Rgb => {
            const n = parseInt(hex.replace('#', ''), 16);
            return Number.isNaN(n) ? [0.2, 0.4, 1] : [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
        };

        const splat = (x: number, y: number, dx: number, dy: number, color: Rgb) => {
            const vel = velocity!;
            const aspect = canvas.width / canvas.height;
            const u = use(splatProgram);
            gl.uniform1f(u.aspectRatio, aspect);
            gl.uniform2f(u.point, x, y);
            gl.uniform1f(u.radius, (SPLAT_RADIUS / 100) * (aspect > 1 ? aspect : 1));

            bind(u.uTarget, vel.read, 0);
            gl.uniform3f(u.color, dx, dy, 0);
            blit(vel.write);
            vel.swap();

            bind(u.uTarget, dye.read, 0);
            gl.uniform3f(u.color, color[0] * DYE_INTENSITY, color[1] * DYE_INTENSITY, color[2] * DYE_INTENSITY);
            blit(dye.write);
            dye.swap();
        };

        const step = (dt: number) => {
            const vel = velocity!;
            const texel = () => gl.uniform2f(u.texelSize, 1 / vel.read.width, 1 / vel.read.height);
            gl.disable(gl.BLEND);

            let u = use(curlProgram);
            texel();
            bind(u.uVelocity, vel.read, 0);
            blit(curl);

            u = use(vorticityProgram);
            texel();
            bind(u.uVelocity, vel.read, 0);
            bind(u.uCurl, curl, 1);
            gl.uniform1f(u.curl, CURL);
            gl.uniform1f(u.dt, dt);
            blit(vel.write);
            vel.swap();

            u = use(divergenceProgram);
            texel();
            bind(u.uVelocity, vel.read, 0);
            blit(divergence);

            u = use(pressureProgram);
            texel();
            bind(u.uDivergence, divergence, 0);
            for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
                bind(u.uPressure, pressure.read, 1);
                blit(pressure.write);
                pressure.swap();
            }

            u = use(gradientProgram);
            texel();
            bind(u.uPressure, pressure.read, 0);
            bind(u.uVelocity, vel.read, 1);
            blit(vel.write);
            vel.swap();

            u = use(advectionProgram);
            texel();
            bind(u.uVelocity, vel.read, 0);
            bind(u.uSource, vel.read, 1);
            gl.uniform1f(u.dt, dt);
            gl.uniform1f(u.dissipation, VELOCITY_DISSIPATION);
            blit(vel.write);
            vel.swap();

            bind(u.uVelocity, vel.read, 0);
            bind(u.uSource, dye.read, 1);
            gl.uniform2f(u.texelSize, 1 / dye.read.width, 1 / dye.read.height);
            gl.uniform1f(u.dissipation, DENSITY_DISSIPATION);
            blit(dye.write);
            dye.swap();
        };

        const render = () => {
            const u = use(displayProgram);
            bind(u.uTexture, dye.read, 0);
            gl.clearColor(0, 0, 0, 0);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.clear(gl.COLOR_BUFFER_BIT);
            blit(null);
        };

        let frame = 0;
        let last = 0;
        let lastMove = 0;
        let running = false;
        const startTime = performance.now();
        const pointer = { x: 0, y: 0, active: false };

        const loop = (now: number) => {
            const dt = Math.min((now - last) / 1000, 0.0166) || 0.0166;
            last = now;
            step(dt);
            render();
            if (now - lastMove > IDLE_STOP_MS) {
                running = false;
                return;
            }
            frame = requestAnimationFrame(loop);
        };

        const onMove = (event: PointerEvent) => {
            const rect = canvas.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width;
            const y = 1 - (event.clientY - rect.top) / rect.height;
            if (x < 0 || x > 1 || y < 0 || y > 1) {
                pointer.active = false;
                return;
            }
            if (pointer.active) {
                // The colour drifts with time, not with each movement, blending smoothly
                // from one colour to the next
                const palette = colorsRef.current;
                const phase = (performance.now() - startTime) / COLOR_SECONDS / 1000;
                const from = toRgb(palette[Math.floor(phase) % palette.length]);
                const to = toRgb(palette[(Math.floor(phase) + 1) % palette.length]);
                const f = phase % 1;
                const mix = f * f * (3 - 2 * f);
                const color: Rgb = [
                    from[0] + (to[0] - from[0]) * mix,
                    from[1] + (to[1] - from[1]) * mix,
                    from[2] + (to[2] - from[2]) * mix,
                ];
                splat(x, y, (x - pointer.x) * SPLAT_FORCE, (y - pointer.y) * SPLAT_FORCE, color);
                lastMove = performance.now();
                if (!running) {
                    running = true;
                    last = lastMove;
                    frame = requestAnimationFrame(loop);
                }
            }
            pointer.x = x;
            pointer.y = y;
            pointer.active = true;
        };
        const onLeave = () => { pointer.active = false; };

        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(canvas);
        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerleave', onLeave);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerleave', onLeave);
            // No loseContext() here: React can mount this effect again on the same canvas
            // (Strict Mode does), and getContext would then hand back the lost context, which
            // paints the canvas white. The context goes with the canvas when it leaves the page.
        };
    }, []);

    return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
