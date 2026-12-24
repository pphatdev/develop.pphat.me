/**
 * The hero's self-building canvas: three agent cursors (Planner, Designer, Builder) build
 * something on a board, one story per service, shown as slides: a client portal (Website
 * portal) and an SEO audit and fix (SEO services). Each agent says which task it has taken. The slides scroll sideways (swipe, trackpad) and snap to the centre; clicking a neighbour
 * scrolls to it. Each slide is one story with its one build; it replays, never moving on.
 * The stories live in ./build, on a shared engine (./build/engine.tsx).
 *
 * Effects follow the libraries-dev decision rules: thinking orbs (size 20) beside the status,
 * in the state that matches the current task. Every task stays on screen for over 2s, the
 * minimum for an orb.
 *
 * Scrolling zooms the card: it starts at the page column's width and, by the time it sits
 * fully in view, spans the viewport less two peeks, where the previous and next stories show
 * as slides to its left and right. Then the card pins and scrolling the page slides it from
 * story to story (see useZoom). Clicking a neighbour's peeking edge scrolls the page to it.
 *
 * On the server and before hydration the board shows the first story's opening frame (empty,
 * cursors parked). Only the centred slide plays. Under prefers-reduced-motion each story
 * shows finished with the cursors at rest, there is no pin, and the peeks and swipe change
 * the story.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { ThinkingOrb } from 'thinking-orbs';
import { BUILD_AGENTS } from '../content';
import { AgentCursor, box, DOCK, FRAME, u, type BaseScene, type Story } from './build/engine';
import { PORTAL_STORY } from './build/portal';
import { SEO_STORY } from './build/seo';

/** Each story has its own scene type, hence `any`. */
export const STORIES: Story<any>[] = [PORTAL_STORY, SEO_STORY];


function useMounted(): boolean {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    return mounted;
}

function usePrefersReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReduced(mq.matches);
        const on = (e: MediaQueryListEvent) => setReduced(e.matches);
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, []);
    return reduced;
}

/** Gap between slides, and the most of each neighbour that peeks in at full zoom. */
/** The hero's entrance ends with the card landing (site.css: .agent-build-rise, 1250ms delay
 *  + 1100ms); the first story waits for what is left of that, from navigation start. */
const INTRO_MS = 2350;

const GAP = 24;
const PEEK = (vw: number) => Math.min(vw * 0.06, 120);

/**
 * Scroll-linked zoom, then a pin that scrolls through the stories.
 *
 * Zoom, 0 → 1: 0 with the page at the top, 1 once the card has risen to where it fits the
 * viewport at full size (centred, or 24px from the top when taller). Built for the
 * compositor: the slides are laid out once at their full width (`--w`: the viewport less two
 * peeks) and `.ab-zoom` is scaled down from that (to the page column's width at 0), so
 * scrolling changes one transform and never re-lays out the boards. A negative margin gives
 * back the height the scale takes away. Layout is read only on resize; a scroll frame does
 * arithmetic and writes only what moved. Narrow screens (< 900px) have no room to grow: the
 * scale stays 1. `is-zoomed` (most of the way in) fades in the neighbours, once.
 *
 * Pin (with `scrub`): once fully zoomed the card sticks, and the page scrolls under it for
 * one stretch (`PIN_VH` of the window) per further story. The page scroll sets a target
 * position (each stretch holds the story still at its ends and slides to the next one in
 * the middle) and the slides glide after it, eased frame by frame (`GLIDE_MS`), so wheel
 * steps turn into one smooth motion. Only the slides move (a transform): the page is never
 * held or pulled anywhere. A story starts playing once its slide has arrived, not halfway,
 * so neither board swaps its frame mid-slide (`onSlide`). After the last story the page
 * carries on. Returns `pinTo(i)`: scroll the page to story i's spot, for the
 * peeks.
 *
 * Without `scrub` (reduced motion) there is no pin: the carousel scrolls by itself (peeks,
 * swipe) and page scrolling only zooms.
 */
const PIN_VH = 1.1;
/** Share of each stretch, at each end, where the story holds still. */
const HOLD = 0.2;
/** How quickly the slides catch up with the scroll: the time constant of the easing. */
const GLIDE_MS = 110;
/** A slide counts as arrived (and its story starts) this close to its spot, in slides. */
const ARRIVED = 0.03;

function useZoom(ref: RefObject<HTMLElement | null>, scrub: boolean, onSlide: RefObject<(i: number) => void>) {
    const pinTo = useRef<(i: number) => void>(() => {});
    useEffect(() => {
        const el = ref.current;
        const zoom = el?.querySelector<HTMLElement>('.ab-zoom');
        const rise = el?.querySelector<HTMLElement>('.agent-build-rise');
        const track = el?.querySelector<HTMLElement>('.ab-carousel');
        const slides = el?.querySelector<HTMLElement>('.ab-slides');
        if (!el || !zoom || !rise || !track || !slides) return;
        const n = STORIES.length;
        let frame = 0;
        let glide = 0;
        let lastT = 0;
        let target = 0;
        let pos = 0;
        let s0 = 1;
        let top = 0;
        let h = 0;
        let vh = 0;
        let step = 0;
        let pin = 0;
        let lastP = -1;
        let slide = -1;
        const gap = () => Math.max(24, (vh - h) / 2);
        const endY = () => Math.max(0, top - gap());
        /** Page scroll → carousel position, in slides: holds at each story, eased between. */
        const posAt = (y: number) => {
            const k = Math.min(n - 1, Math.max(0, (y - endY()) / pin));
            const i = Math.min(n - 2, Math.floor(k));
            const t = Math.min(1, Math.max(0, (k - i - HOLD) / (1 - 2 * HOLD)));
            return i + t * t * (3 - 2 * t);
        };
        const update = () => {
            frame = 0;
            const y = window.scrollY;
            const end = endY();
            const p = end <= 0 ? 1 : Math.min(1, Math.max(0, y / end));
            if (Math.abs(p - lastP) >= 0.001) {
                lastP = p;
                const scale = s0 + (1 - s0) * p;
                zoom.style.transform = scale === 1 ? '' : `scale(${scale.toFixed(4)})`;
                el.style.marginBottom = scale === 1 ? '' : `${(-(1 - scale) * h).toFixed(1)}px`;
                el.classList.toggle('is-zoomed', p > 0.6);
            }
            if (!pin) return;
            target = posAt(y);
            if (!glide && Math.abs(target - pos) > 0.0005) {
                lastT = performance.now();
                glide = requestAnimationFrame(step1);
            }
        };
        /** Write the slides' offset, and start a story once its slide has arrived. */
        const place = () => {
            slides.style.transform = `translate3d(${(-pos * step).toFixed(2)}px, 0, 0)`;
            const at = Math.round(pos);
            if (at !== slide && Math.abs(pos - at) < ARRIVED) {
                slide = at;
                onSlide.current(at);
            }
        };
        /** One frame of the glide: close the gap to the target, frame-rate independent. */
        const step1 = (t: number) => {
            const dt = Math.min(64, t - lastT);
            lastT = t;
            pos += (target - pos) * (1 - Math.exp(-dt / GLIDE_MS));
            if (Math.abs(target - pos) < 0.0005) pos = target;
            place();
            glide = pos === target ? 0 : requestAnimationFrame(step1);
        };
        const layout = () => {
            frame = 0;
            const vw = document.documentElement.clientWidth;
            vh = window.innerHeight;
            const gutter = vw < 640 ? 12 : 24;
            const w0 = Math.min(1008, vw - 2 * gutter);
            let w1 = vw >= 900 ? Math.min(1360, vw - 2 * (PEEK(vw) + GAP)) : w0;
            el.style.setProperty('--w', `${w1}px`);
            el.style.setProperty('--vw', `${vw}px`);
            // Never taller than the window: the board grows with the width (625 / 1000) and
            // the rest of the card (header, brief) stays put, so solve for the width that fits.
            const board = zoom.querySelector<HTMLElement>('.ab-board');
            if (w1 > w0 && board) {
                const H = zoom.offsetHeight;
                const B = board.offsetHeight;
                const fit = ((vh - 48 - (H - B)) * w1) / B;
                if (fit < w1) {
                    w1 = Math.max(w0, Math.floor(fit));
                    el.style.setProperty('--w', `${w1}px`);
                }
            }
            s0 = w0 / w1;
            step = w1 + GAP;
            h = zoom.offsetHeight; // layout height: transforms don't change it
            if (scrub) {
                // The pin: the card sticks where it is fully zoomed, for one stretch per story.
                // Real height, not padding: sticky stays inside its parent's content box.
                pin = Math.round(vh * PIN_VH);
                rise.style.top = `${gap()}px`;
                el.style.height = `${h + (n - 1) * pin}px`;
                track.scrollLeft = 0; // the slides move by transform while pinned
            } else {
                track.scrollLeft = Number(track.dataset.index ?? 0) * step;
            }
            top = el.getBoundingClientRect().top + window.scrollY;
            lastP = -1;
            update();
            // A new layout jumps straight to the scroll's spot: no glide on load or resize.
            if (pin) {
                cancelAnimationFrame(glide);
                glide = 0;
                pos = target;
                place();
            }
        };
        pinTo.current = (i) => {
            if (!pin) return;
            window.scrollTo({ top: endY() + i * pin, behavior: 'smooth' });
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        const onResize = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(layout); };
        el.classList.toggle('is-pinned', scrub);
        layout();
        // Fonts and the neighbours (added on hydration) change the height after the first read.
        const ro = new ResizeObserver(onResize);
        ro.observe(zoom);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize);
        return () => {
            cancelAnimationFrame(frame);
            cancelAnimationFrame(glide);
            slides.style.transform = '';
            ro.disconnect();
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onResize);
            el.classList.remove('is-pinned');
            el.style.height = '';
            rise.style.top = '';
            pinTo.current = () => {};
        };
    }, [ref, scrub, onSlide]);
    return pinTo;
}

/** False while the element is off screen or the tab is hidden: nothing needs to animate. */
function useOnScreen(ref: RefObject<HTMLElement | null>): boolean {
    const [inView, setInView] = useState(true);
    const [shown, setShown] = useState(true);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;
        const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
        io.observe(el);
        const vis = () => setShown(document.visibilityState === 'visible');
        vis();
        document.addEventListener('visibilitychange', vis);
        return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis); };
    }, [ref]);
    return inView && shown;
}

/**
 * Plays the story on the centred slide, on a loop, while the card is on screen; it never
 * moves on by itself.
 * Returns its index, its scene and the run number (a new run remounts the board's layer),
 * plus `pick`, called when the carousel settles on another slide. Paused while off screen.
 */
function useStories(mounted: boolean, reduced: boolean, active: boolean) {
    const [index, setIndex] = useState(0);
    const [run, setRun] = useState(0);
    // Tagged with its story, so a switch never renders one story's scene on another's board.
    const [scene, setScene] = useState<{ id: string; s: BaseScene }>({ id: STORIES[0].id, s: STORIES[0].start });
    const story = STORIES[index];
    const first = useRef(true);

    useEffect(() => {
        if (!mounted) return;
        if (reduced) {
            setScene({ id: story.id, s: story.final });
            return;
        }
        // Only the centred slide's story plays, while the card is on screen; off screen it
        // waits on its opening frame and starts over on return.
        setScene({ id: story.id, s: story.start });
        if (!active) return;
        const lead = first.current ? Math.max(0, INTRO_MS - performance.now()) : 0;
        first.current = false;
        const timers = story.script.map(([t, step]) =>
            setTimeout(() => setScene((cur) => ({ id: story.id, s: step(cur.id === story.id ? cur.s : story.start) })), lead + t));
        timers.push(setTimeout(() => setRun((r) => r + 1), lead + story.loopMs));
        return () => timers.forEach(clearTimeout);
    }, [mounted, reduced, active, story, run]);

    const pick = (i: number) => {
        if (i === index) return;
        setIndex(i);
        setRun((r) => r + 1);
    };
    const s = scene.id === story.id ? scene.s : story.start;
    return { index, story, s, run, pick };
}

interface CardProps {
    story: Story<any>;
    s: BaseScene;
    /** The slide in the middle: it plays; the others show their finished frame. */
    live: boolean;
    running: boolean;
    run: number;
}

function Card({ story, s, live, running, run }: CardProps) {
    const { tasks, Board, Ghost } = story;
    const done = s.task >= tasks.length;
    const current = live && s.task >= 0 && !done ? tasks[s.task] : null;
    const status = done ? story.done : current ? `Task ${s.task + 1} of ${tasks.length}` : 'Reading the brief';
    const carried = new Set(Object.values(s.cursors).map((c) => c.carry));
    return (
        <figure className="agent-build" aria-label={`Example build: ${story.label}`}>
            <figcaption className="agent-build-head">
                <span className="card-label">Example build</span>
                <span className="ab-story">{story.label}</span>
                <span className="ab-presence" aria-hidden="true">
                    {BUILD_AGENTS.map((a) => (
                        <i key={a.id} className={current?.agent === a.id ? 'is-active' : undefined} style={{ '--agent': a.color } as CSSProperties} title={a.name}>{a.name[0]}</i>
                    ))}
                </span>
                <span className={`agent-build-state${done ? ' is-done' : ''}`}>
                    {current && running && <ThinkingOrb state={current.orb} size={20} theme="dark" aria-hidden="true" />}
                    {status}
                </span>
            </figcaption>
            <p className="agent-build-brief"><span>Brief</span>{story.brief}</p>

            {/* The plan: one step per task, in its agent's colour; done, current, still to come. */}
            <ol className="ab-steps" aria-hidden="true">
                {tasks.map((t, i) => {
                    const agent = BUILD_AGENTS.find((a) => a.id === t.agent)!;
                    const state = i < s.task || done ? 'is-done' : current && i === s.task ? 'is-now' : '';
                    return (
                        <li key={t.say} className={state || undefined} style={{ '--agent': agent.color } as CSSProperties}>
                            <span className="ab-step-text"><b>{agent.name}</b>{t.say}</span>
                        </li>
                    );
                })}
            </ol>

            <div className="ab-board" role="img" aria-label={story.aria}>
                <div className="ab-frame" style={box(FRAME.x, FRAME.y, FRAME.w, FRAME.h)} />

                <div className={`ab-layer${s.clearing ? ' is-clearing' : ''}`} key={live ? `run-${run}` : 'still'}>
                    <Board s={s} />
                </div>

                <div className="ab-dock" style={box(0, DOCK.y, 1000, DOCK.h)}>
                    <span className="ab-dock-label" style={{ left: u(60) }}>Blocks</span>
                    {story.dock.map((c) => (
                        <span
                            key={c.key}
                            className={`ab-chip${carried.has(c.key) ? ' is-lifted' : c.used?.(s) ? ' is-used' : ''}`}
                            style={{ left: u(c.x), width: u(c.w) }}
                        >
                            {c.swatch && <i className="ab-chip-swatch" />}
                            {c.label}
                        </span>
                    ))}
                </div>

                {BUILD_AGENTS.map((a) => {
                    const c = s.cursors[a.id];
                    return <AgentCursor key={a.id} id={a.id} c={c} ghost={c.carry ? <Ghost kind={c.carry} /> : null} />;
                })}
            </div>
        </figure>
    );
}

export default function AgentBuild() {
    const mounted = useMounted();
    const reduced = usePrefersReducedMotion();
    const stage = useRef<HTMLDivElement>(null);
    const track = useRef<HTMLDivElement>(null);
    // Only the centred slide plays, and only while the card is on screen.
    const active = useOnScreen(stage);
    const running = mounted && !reduced && active;
    const { index, s, run, pick } = useStories(mounted, reduced, active);
    const pickRef = useRef(pick);
    pickRef.current = pick;
    // Page scrolling moves through the stories (the pin), except under reduced motion.
    const scrub = mounted && !reduced;
    const pinTo = useZoom(stage, scrub, pickRef);

    // The carousel is a native horizontal scroller that snaps a slide to the centre: swipe,
    // trackpad, shift-wheel or a click on a peek. When a scroll settles, the slide nearest the
    // centre is the one that plays. One listener for the component's life.
    useEffect(() => {
        const el = track.current;
        // While pinned the page drives the carousel, and `useZoom` picks the story.
        if (!el || !mounted || scrub) return;
        const settle = () => {
            const slide = el.querySelector<HTMLElement>('.ab-slide');
            const step = (slide?.offsetWidth ?? 1) + GAP;
            const i = Math.max(0, Math.min(STORIES.length - 1, Math.round(el.scrollLeft / step)));
            pickRef.current(i);
        };
        if ('onscrollend' in window) {
            el.addEventListener('scrollend', settle);
            return () => el.removeEventListener('scrollend', settle);
        }
        let timer = 0;
        const on = () => { clearTimeout(timer); timer = window.setTimeout(settle, 120); };
        el.addEventListener('scroll', on, { passive: true });
        return () => { clearTimeout(timer); el.removeEventListener('scroll', on); };
    }, [mounted, scrub]);

    /** Bring slide i to the centre: while pinned, by scrolling the page to its spot. */
    const slide = (i: number) => {
        const el = track.current;
        const first = el?.querySelector<HTMLElement>('.ab-slide');
        if (!el || !first || i < 0 || i >= STORIES.length) return;
        if (scrub) {
            pinTo.current(i);
            return;
        }
        pick(i);
        el.scrollTo({ left: i * (first.offsetWidth + GAP), behavior: reduced ? 'auto' : 'smooth' });
    };

    return (
        <div ref={stage} className="agent-build-stage">
            <div className="agent-build-rise">
                <div className="ab-zoom">
                    <div ref={track} id="ab-carousel" className="ab-carousel" data-index={index} aria-roledescription="carousel" aria-label="Example builds">
                        <div className="ab-slides">
                            {STORIES.map((st, i) => {
                                const live = i === index;
                                // The server sends only the first card; the others come with hydration.
                                if (i > 0 && !mounted) return null;
                                return (
                                    <div
                                        key={st.id}
                                        className={`ab-slide${live ? ' is-current' : ''}`}
                                        aria-roledescription="slide"
                                        aria-label={`${i + 1} of ${STORIES.length}: ${st.label}`}
                                    >
                                        <div className="ab-slide-card" inert={!live} aria-hidden={!live}>
                                            <Card story={st} s={live ? s : st.final} live={live} running={running} run={run} />
                                        </div>
                                        {!live && (
                                            <button type="button" className="ab-slide-peek" onClick={() => slide(i)} aria-label={`Show the ${st.label} build`} />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
