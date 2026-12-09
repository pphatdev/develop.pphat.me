/**
 * Landing page served at `/` to browsers.
 *
 * Visual language follows the pphat.me registry design system
 * (github.com/pphatdev/registry.pphat.me, design.md): an always-dark
 * hero, square hairline frames with corner brackets, `//` mono labels, numbered
 * rulers, brand green only on the logo, nav and
 * status lights, and the sky accent for anything in flight.
 *
 * The page is HTML + CSS + declarative SVG (SMIL) only: the security
 * middleware's CSP forbids inline scripts (#28), so every animation here is
 * script-free and all of them stop under `prefers-reduced-motion`.
 */

import { COLLECTION, COLLECTION_TOTAL, type Access, type CollectionFeature, type FeaturedRequest } from './collection.generated';

export interface HomeViewProps {
    version: string;
    /** Cloudflare data center that served the request (e.g. "SIN"), when known. */
    colo?: string;
}

/* ------------------------------------------------------------------ data -- */

const LLMS_LINKS = [
    { href: '/llms.txt', note: 'site-wide index' },
    { href: '/about/llms.txt', note: 'about page' },
    { href: '/contact/llms.txt', note: 'contact page' },
];

const REPO = 'https://github.com/pphatdev/api.pphat.me';
/** The API this page documents; it lives on its own host. */
const API = 'https://api.pphat.me';

/* ------------------------------------------------------------------- seo -- */

/** Canonical URL of this page: api.pphat.me redirects browsers here. */
const SITE = 'https://develop.pphat.me/';
const SEO_TITLE = 'Behind the Science';
const SEO_DESCRIPTION = "Docs for api.pphat.me, the REST API behind pphat.me: articles, projects, experiences, services and auth as JSON, served from Cloudflare's edge.";

/**
 * schema.org data for search engines. A JSON-LD block is data, not script: the CSP
 * (`script-src 'none'`) still blocks every executable script on the page.
 */
const STRUCTURED_DATA = {
    '@context': 'https://schema.org',
    '@graph': [
        { '@type': 'WebSite', '@id': `${SITE}#website`, url: SITE, name: 'api.pphat.me docs', description: SEO_DESCRIPTION, inLanguage: 'en', publisher: { '@id': 'https://pphat.me/#person' } },
        { '@type': 'WebAPI', '@id': `${API}/#api`, name: 'api.pphat.me', url: API, description: 'REST API powering pphat.me: articles, projects, profile content and AI.', documentation: SITE, provider: { '@id': 'https://pphat.me/#person' } },
        { '@type': 'Person', '@id': 'https://pphat.me/#person', name: 'Sophat LEAT', alternateName: 'PPhat', url: 'https://pphat.me', jobTitle: 'Senior Front End Developer', sameAs: ['https://github.com/pphatdev'] },
    ],
};

/** JSON for a `<script type="application/ld+json">` block, with `<` escaped so it cannot close the tag. */
const jsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');

/* --------------------------------------------------------------- helpers -- */

const escapeHtml = (value: string): string =>
    value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

const pad = (n: number, width = 2): string => String(n).padStart(width, '0');

/** Corner brackets for any `position: relative` frame. */
const BRACKETS = '<i class="br tl"></i><i class="br tr"></i><i class="br bl"></i><i class="br br-"></i>';

const LOGO_PATH = 'M10 11l-4 5 4 5M22 11l4 5-4 5M18 9l-4 14';

const FAVICON =
    'data:image/svg+xml,' +
    encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' fill='#0c1117'/><path d='${LOGO_PATH}' stroke='#3dd598' stroke-width='2.4' fill='none' stroke-linecap='square'/></svg>`,
    );

const logo = (size: number, cls = 'logo'): string =>
    `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><path d="${LOGO_PATH}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>`;

/* ------------------------------------------------------------------ flow -- */

/**
 * The hero replays real request journeys through the five stages a request
 * actually crosses: the visitor's device, the pphat.me blog (server-rendered,
 * calling the API with its API key), the Hono worker at the edge, the route
 * handler, and the database (Turso / libSQL in production; D1 is the fallback).
 * Every label below names real code: handlers, middleware order, SQL, headers.
 */

type NodeId = 'device' | 'blog' | 'edge' | 'api' | 'db';
const NODES: NodeId[] = ['device', 'blog', 'edge', 'api', 'db'];

interface TraceLine {
    node: NodeId;
    dir: 'req' | 'res';
    text: string;
    skipped?: boolean;
}

interface Scenario {
    title: string;
    tag: string;
    /** Last node the request reaches before turning back (edge on a cache hit). */
    turn: NodeId;
    lines: TraceLine[];
}

const SCENARIOS: Scenario[] = [
    {
        title: 'Read an article',
        tag: 'cache MISS',
        turn: 'db',
        lines: [
            { node: 'device', dir: 'req', text: 'opens <em>pphat.me/articles/my-article-slug</em>' },
            { node: 'blog', dir: 'req', text: '<b>GET</b> <em>/v1/api/articles/my-article-slug</em> · ApiKey ••••' },
            { node: 'edge', dir: 'req', text: 'cors → secure → rate-limit → cache <i>MISS</i>' },
            { node: 'api', dir: 'req', text: '<code>ArticlesController.getBySlugOrId</code>' },
            { node: 'db', dir: 'req', text: '<code>SELECT * FROM articles WHERE slug = ?1</code>' },
            { node: 'db', dir: 'res', text: '1 row · + stats, prev / next slugs' },
            { node: 'api', dir: 'res', text: '<s>200</s> application/json' },
            { node: 'edge', dir: 'res', text: 'stored at the edge for 60s · <code>x-cache: MISS</code>' },
            { node: 'blog', dir: 'res', text: 'renders the post to HTML' },
            { node: 'device', dir: 'res', text: 'page painted' },
        ],
    },
    {
        title: 'Send a message',
        tag: 'write',
        turn: 'db',
        lines: [
            { node: 'device', dir: 'req', text: 'submits the contact form' },
            { node: 'blog', dir: 'req', text: '<b>POST</b> <em>/v1/api/contact</em> · { name, email, message }' },
            { node: 'edge', dir: 'req', text: 'cors → secure → body-limit → rate-limit · not cached' },
            { node: 'api', dir: 'req', text: '<code>ContactController.submit</code> · validates fields' },
            { node: 'db', dir: 'req', text: '<code>INSERT INTO contact_messages (…)</code>' },
            { node: 'db', dir: 'res', text: 'row written' },
            { node: 'api', dir: 'res', text: '<s>201</s> · email to the owner queued with <code>waitUntil</code>' },
            { node: 'edge', dir: 'res', text: 'passes through · nothing cached' },
            { node: 'blog', dir: 'res', text: 'shows “Message sent successfully”' },
            { node: 'device', dir: 'res', text: 'done' },
        ],
    },
    {
        title: 'Repeat visit',
        tag: 'cache HIT',
        turn: 'edge',
        lines: [
            { node: 'device', dir: 'req', text: 'opens the resume on <em>pphat.me</em>' },
            { node: 'blog', dir: 'req', text: '<b>GET</b> <em>/v1/api/experiences/timeline</em> · ApiKey ••••' },
            { node: 'edge', dir: 'req', text: 'rate-limit → cache <i class="hit">HIT</i> · fresh copy for this key' },
            { node: 'api', dir: 'req', text: 'skipped', skipped: true },
            { node: 'db', dir: 'req', text: 'skipped · no query', skipped: true },
            { node: 'edge', dir: 'res', text: '<s>200</s> from cache · <code>x-cache: HIT</code>' },
            { node: 'blog', dir: 'res', text: 'renders the resume' },
            { node: 'device', dir: 'res', text: 'page painted' },
        ],
    },
];

/** Seconds per scenario, and the whole replay. */
const SCENE = 9.5;
const CYCLE = SCENE * SCENARIOS.length;
/** Seconds a packet takes to cross one hop, and the pause at each node. */
const HOP = 0.55;
const DWELL = 0.45;

/** Percent of the replay cycle at `seconds`, for keyframe stops. */
const pct = (seconds: number): string => `${+((Math.max(0, Math.min(CYCLE, seconds)) / CYCLE) * 100).toFixed(3)}%`;

interface Timing {
    /** When the packet reaches each node, going out and coming back. */
    reqAt: Partial<Record<NodeId, number>>;
    resAt: Partial<Record<NodeId, number>>;
    hops: { from: number; dir: 'req' | 'res'; t0: number; t1: number }[];
}

/** Time table for one scenario, relative to its start. */
function timing(s: Scenario): Timing {
    const turn = NODES.indexOf(s.turn);
    const reqAt: Timing['reqAt'] = {};
    const resAt: Timing['resAt'] = {};
    const hops: Timing['hops'] = [];
    let t = 0.3;
    reqAt.device = t;
    for (let k = 0; k < turn; k++) {
        const t0 = t + DWELL;
        hops.push({ from: k, dir: 'req', t0, t1: t0 + HOP });
        t = t0 + HOP;
        reqAt[NODES[k + 1]] = t;
    }
    t += 0.35; // work done at the turning point (query, cache lookup)
    resAt[s.turn] = t;
    for (let k = turn; k > 0; k--) {
        const t0 = t + DWELL;
        hops.push({ from: k, dir: 'res', t0, t1: t0 + HOP });
        t = t0 + HOP;
        resAt[NODES[k - 1]] = t;
    }
    return { reqAt, resAt, hops };
}

const TIMINGS = SCENARIOS.map(timing);

/* Board geometry (1000 × 300 viewBox for the wires; nodes share it). */
const NODE_Y = 120;
const NODE_BOX: Record<NodeId, [number, number]> = {
    device: [0, 150], blog: [205, 355], edge: [428, 572], api: [645, 795], db: [850, 1000],
};
const LANE = { req: NODE_Y - 9, res: NODE_Y + 9 };

const NODE_META: Record<NodeId, { no: string; title: string; sub: string; icon: string }> = {
    device: { no: '01', title: 'user device', sub: 'browser · phone', icon: 'M7 2h10v20H7zM11 18h2' },
    blog: { no: '02', title: 'blog post', sub: 'pphat.me · SSR', icon: 'M5 3h10l4 4v14H5zM15 3v4h4M8 11h8M8 15h8M8 19h5' },
    edge: { no: '03', title: 'hono · edge', sub: 'cloudflare workers', icon: '' },
    api: { no: '04', title: 'api', sub: '/v1/api · handlers', icon: 'M8 4c-3 0-3 2-3 4s-1 4-2 4c1 0 2 2 2 4s0 4 3 4M16 4c3 0 3 2 3 4s1 4 2 4c-1 0-2 2-2 4s0 4-3 4' },
    db: { no: '05', title: 'db', sub: 'turso · libSQL', icon: 'M4 6c0-3 16-3 16 0v12c0 3-16 3-16 0zM4 6c0 3 16 3 16 0M4 12c0 3 16 3 16 0' },
};

function renderFlowWires(): string {
    const lanes: string[] = [];
    const ids: string[] = [];
    for (let k = 0; k < NODES.length - 1; k++) {
        const a = NODE_BOX[NODES[k]][1];
        const b = NODE_BOX[NODES[k + 1]][0];
        ids.push(`<path id="hq${k}" d="M${a} ${LANE.req} H ${b}"/><path id="hs${k}" d="M${b} ${LANE.res} H ${a}"/>`);
        lanes.push(`<use class="lane" href="#hq${k}"/><use class="lane" href="#hs${k}"/><use class="flow-q" href="#hq${k}"/><use class="flow-s" href="#hs${k}"/>`);
        lanes.push(`<rect class="port" x="${a - 3}" y="${LANE.req - 3}" width="6" height="6"/><rect class="port" x="${b - 3}" y="${LANE.req - 3}" width="6" height="6"/><rect class="port" x="${a - 3}" y="${LANE.res - 3}" width="6" height="6"/><rect class="port" x="${b - 3}" y="${LANE.res - 3}" width="6" height="6"/>`);
    }

    const packets = TIMINGS.flatMap((tm, s) =>
        tm.hops.map((h) => {
            const t0 = s * SCENE + h.t0;
            const t1 = s * SCENE + h.t1;
            const id = h.dir === 'req' ? `hq${h.from}` : `hs${h.from - 1}`;
            const k = (x: number) => +(x / CYCLE).toFixed(4);
            return `<g class="pkt ${h.dir}" opacity="0">
          <circle r="7" class="halo"/><circle r="3.2"/>
          <animateMotion dur="${CYCLE}s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;${k(t0)};${k(t1)};1"><mpath href="#${id}"/></animateMotion>
          <animate attributeName="opacity" dur="${CYCLE}s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;${k(t0 - 0.02)};${k(t0)};${k(t1)};${k(t1 + 0.02)};1"/>
        </g>`;
        }),
    ).join('');

    return `<svg class="fwires" viewBox="0 0 1000 240" aria-hidden="true"><defs>${ids.join('')}</defs>${lanes.join('')}${packets}</svg>`;
}

/** Keyframes that switch `--lit` on for each [start, end] window (absolute seconds). */
/** Which way the scan line sweeps during a visit. */
type Sweep = 'ltr' | 'rtl' | 'turn';

/**
 * Keyframes that switch `--lit` on for each [start, end] window (absolute seconds).
 * With a sweep, `--scan` (0 = left edge, 1 = right edge) moves once across the window:
 * left → right while the request goes out, right → left as the response comes back,
 * and out and back where the request turns around. It resets while hidden.
 */
function litFrames(name: string, windows: [number, number, Sweep?][]): string {
    const from = (w: Sweep | undefined) => (w === 'rtl' ? ' --scan: 1;' : w ? ' --scan: 0;' : '');
    const to = (w: Sweep | undefined) => (w === 'ltr' ? ' --scan: 1;' : w ? ' --scan: 0;' : '');
    const sorted = windows.sort((x, y) => x[0] - y[0]);
    const stops = [`0% { --lit: 0;${from(sorted[0]?.[2])} }`];
    for (const [a, b, w] of sorted) {
        stops.push(`${pct(a - 0.12)} { --lit: 0;${from(w)} }`, `${pct(a)} { --lit: 1;${from(w)} }`);
        if (w === 'turn') stops.push(`${pct((a + b) / 2)} { --scan: 1; }`);
        stops.push(`${pct(b)} { --lit: 1;${to(w)} }`, `${pct(b + 0.3)} { --lit: 0;${to(w)} }`);
    }
    stops.push(`100% { --lit: 0;${to(sorted[sorted.length - 1]?.[2])} }`);
    return `@keyframes ${name} { ${stops.join(' ')} }`;
}

/** Keyframes that show an element from `a` until `b` (absolute seconds). */
const showFrames = (name: string, a: number, b: number): string =>
    `@keyframes ${name} { 0%, ${pct(a)} { opacity: 0; transform: translateY(4px); } ${pct(a + 0.2)}, ${pct(b - 0.25)} { opacity: 1; transform: none; } ${pct(b)}, 100% { opacity: 0; transform: none; } }`;

function flowKeyframes(): string {
    const out: string[] = [];
    // nodes light while the packet sits on them
    for (const n of NODES) {
        const windows: [number, number, Sweep][] = [];
        TIMINGS.forEach((tm, s) => {
            const base = s * SCENE;
            if (n === SCENARIOS[s].turn) {
                windows.push([base + tm.reqAt[n]!, base + tm.resAt[n]! + DWELL, 'turn']);
                return;
            }
            if (tm.reqAt[n] !== undefined) windows.push([base + tm.reqAt[n]!, base + tm.reqAt[n]! + DWELL + 0.1, 'ltr']);
            if (tm.resAt[n] !== undefined) windows.push([base + tm.resAt[n]!, base + tm.resAt[n]! + DWELL + 0.1, 'rtl']);
        });
        out.push(litFrames(`node-${n}`, windows));
    }
    SCENARIOS.forEach((sc, s) => {
        const base = s * SCENE;
        const tm = TIMINGS[s];
        // scenario tab + its trace block
        out.push(litFrames(`tab-${s}`, [[base + 0.01, base + SCENE - 0.31]]));
        out.push(showFrames(`trace-${s}`, base, base + SCENE));
        // "skipped" stamps on nodes the request never reaches
        const turn = NODES.indexOf(sc.turn);
        NODES.slice(turn + 1).forEach((n) => out.push(showFrames(`skip-${n}-${s}`, base + tm.reqAt[sc.turn]! + 0.2, base + SCENE)));
        // trace lines appear when their step happens
        sc.lines.forEach((ln, i) => {
            const at = ln.skipped ? tm.reqAt[sc.turn]! + 0.2 : (ln.dir === 'req' ? tm.reqAt[ln.node] : tm.resAt[ln.node]) ?? 0;
            out.push(showFrames(`ln-${s}-${i}`, base + at, base + SCENE));
        });
    });
    // edge middleware pills light in order as each request passes through
    ['cors', 'secure', 'limit', 'cache'].forEach((_, j) => {
        const windows = TIMINGS.map((tm, s): [number, number] => {
            const t = s * SCENE + tm.reqAt.edge! + j * 0.1;
            return [t, t + 0.35];
        });
        out.push(litFrames(`pill-${j}`, windows));
    });
    return out.join('\n');
}

const nodeIcon = (d: string): string =>
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

function renderFlowNodes(colo: string): string {
    return NODES.map((n) => {
        const m = NODE_META[n];
        const [x0, x1] = NODE_BOX[n];
        const style = `left:${x0 / 10}%;width:${(x1 - x0) / 10}%`;
        const skips = SCENARIOS.map((sc, s) => (NODES.indexOf(n) > NODES.indexOf(sc.turn) ? `<span class="skip" style="animation-name:skip-${n}-${s}">skipped</span>` : '')).join('');
        if (n === 'edge') {
            return `<div class="fnode edge" style="${style};animation-name:node-edge">
          <div class="hub-glow"></div>
          <div class="orbit o2"><i></i></div>
          <div class="orbit o1"><i></i></div>
          <div class="hub-core">${logo(40)}<small>hono · edge</small><small class="colo">colo ${colo}</small></div>
          <i class="scan"><i></i></i>
          <div class="mw">${['cors', 'secure', 'limit', 'cache'].map((p, j) => `<span style="animation-name:pill-${j}">${p}</span>`).join('')}</div>
        </div>`;
        }
        return `<div class="fnode" style="${style};animation-name:node-${n}">${BRACKETS}<i class="scan"><i></i></i>
          <div class="fn-h"><span>${m.no}</span><span class="fn-dot"></span></div>
          <div class="fn-i">${nodeIcon(m.icon)}</div>
          <b>${m.title}</b>
          <small>${m.sub}</small>${skips}
        </div>`;
    }).join('');
}

function renderTrace(): string {
    const tabs = SCENARIOS.map((sc, s) => `<span class="tab" style="animation-name:tab-${s}"><b>${pad(s + 1)}</b> ${sc.title.toLowerCase()}</span>`).join('');
    const blocks = SCENARIOS.map((sc, s) => {
        const line = (ln: TraceLine, i: number) =>
            `<li class="${ln.dir}${ln.skipped ? ' skipped' : ''}" style="animation-name:ln-${s}-${i}"><span class="n">${pad(i + 1)}</span><span class="d">${ln.dir === 'req' ? '→' : '←'}</span><span class="w">${ln.node}</span><span class="t">${ln.text}</span></li>`;
        const req = sc.lines.map((ln, i) => [ln, i] as const).filter(([ln]) => ln.dir === 'req').map(([ln, i]) => line(ln, i)).join('');
        const res = sc.lines.map((ln, i) => [ln, i] as const).filter(([ln]) => ln.dir === 'res').map(([ln, i]) => line(ln, i)).join('');
        return `<div class="tblock" style="animation-name:trace-${s}">
          <ol class="tcol">${req}</ol>
          <ol class="tcol">${res}</ol>
        </div>`;
    }).join('');
    return `<div class="trace">${BRACKETS}
      <div class="trace-h"><span><b>//</b> trace · request lifecycle</span><span class="tabs">${tabs}</span></div>
      <div class="trace-cols"><span>→ request</span><span>← response</span></div>
      <div class="trace-b">${blocks}</div>
    </div>`;
}

/* ------------------------------------------------------------ hero parts -- */

function renderRulers(): string {
    const v = Array.from({ length: 10 }, (_, k) => `<span style="top:${(k + 1) * 96}px">${pad((k + 1) * 96, 4)}</span>`).join('');
    const h = Array.from({ length: 20 }, (_, k) => `<span style="left:${(k + 1) * 96}px">${pad((k + 1) * 96, 4)}</span>`).join('');
    return `<div class="ruler r-left" aria-hidden="true">${v}</div><div class="ruler r-right" aria-hidden="true">${v}</div><div class="ruler r-top" aria-hidden="true">${h}</div>`;
}

/* ------------------------------------------------------ feature explorer -- */

const ACCESS_LABEL: Record<Access, string> = { public: '', optional: 'opt', auth: 'auth', admin: 'admin' };
const ACCESS_TITLE: Record<Access, string> = {
    public: 'No credentials needed',
    optional: 'Works without a token; a token adds more',
    auth: 'Requires a Bearer token or API key',
    admin: 'Requires an admin token',
};

const DEMO_ACCESS: Record<Access, string> = { public: 'no key', optional: 'token optional', auth: 'bearer token', admin: 'admin token' };

const accessBadge = (a: Access): string =>
    a === 'public' ? '' : `<span class="acc ${a}" title="${ACCESS_TITLE[a]}">${ACCESS_LABEL[a]}</span>`;

/** Path with the `/v1/api` prefix dimmed, since the base URL already carries it. */
const pathHtml = (path: string): string => {
    const breakable = (p: string) => escapeHtml(p).replace(/\//g, '<wbr>/');
    return path.startsWith('/v1/api/')
        ? `<span class="pre">/v1/api</span>${breakable(path.slice(7))}`
        : breakable(path);
};

/** Minimal JSON colouring for already-trusted example text. */
const hlJson = (src: string): string =>
    escapeHtml(src).replace(
        /(&quot;(?:(?!&quot;).)*?&quot;)(\s*:)?|(-?\b\d+(?:\.\d+)?\b)|\b(true|false|null)\b/g,
        (_m, str: string, colon: string, num: string, lit: string) =>
            str ? (colon ? `<span class="jk">${str}</span>${colon}` : `<span class="js">${str}</span>`)
                : num ? `<span class="jn">${num}</span>`
                : `<span class="jl">${lit}</span>`,
    );

function curlHtml(f: FeaturedRequest): string {
    const parts: string[] = [];
    const method = f.method === 'GET' ? '' : ` <span class="f">-X</span> ${f.method}`;
    parts.push(`<span class="k">$</span> curl${method} <span class="s">${escapeHtml(f.url)}</span>`);
    if (f.access === 'auth' || f.access === 'admin') parts.push(`  <span class="f">-H</span> <span class="s">"Authorization: Bearer $TOKEN"</span>`);
    for (const h of f.headers) parts.push(`  <span class="f">-H</span> <span class="s">"${escapeHtml(h.key)}: ${escapeHtml(h.value)}"</span>`);
    if (f.body) parts.push(`  <span class="f">-d</span> <span class="s">'</span>${hlJson(f.body)}<span class="s">'</span>`);
    return parts.join(' \\\n');
}

function renderFeature(f: CollectionFeature, i: number): string {
    const counts = { public: 0, optional: 0, auth: 0, admin: 0 } as Record<Access, number>;
    for (const r of f.requests) counts[r.access]++;
    const open = counts.public + counts.optional;

    const rows = f.requests.map((r) => `
          <li${r.key === f.featured.name || r.name === f.featured.name ? ' class="is-featured"' : ''}>
            <span class="m ${r.method}">${r.method}</span>
            <span class="rq"><code>${pathHtml(r.path)}</code><span class="nm">${escapeHtml(r.name)}${r.summary ? ` <i>· ${escapeHtml(r.summary)}</i>` : ''}</span></span>
            ${accessBadge(r.access)}
          </li>`).join('');

    const ff = f.featured;
    const query = ff.query.length ? `
          <div class="ex-sub"><span>// query</span><span>${pad(ff.query.length)}</span></div>
          <dl class="ex-q">${ff.query.map((q) => `<div><dt>${escapeHtml(q.key)}<b>=${escapeHtml(q.value)}</b></dt><dd>${escapeHtml(q.note)}</dd></div>`).join('')}</dl>` : '';
    const example = ff.example ? `
          <div class="ex-sub"><span>// response</span><span><s>${ff.example.status}</s> ${escapeHtml(ff.example.statusText)}</span></div>
          <pre class="ex-json">${hlJson(ff.example.body)}</pre>` : `
          <div class="ex-sub"><span>// response</span><span>run it to see</span></div>
          <p class="ex-note">${ff.method === 'GET' ? 'Returns JSON' : 'Responds with JSON'}${ff.url.includes('llms.txt') ? ' — plain text here, not JSON' : ''}. ${escapeHtml(ff.summary)}</p>`;

    return `
      <section class="ex-panel" id="p-${f.id}" aria-labelledby="h-${f.id}">
        <header class="ex-head">
          <div>
            <div class="kicker"><b>//</b> ${pad(i + 1)} · ${escapeHtml(f.title.toLowerCase())}</div>
            <h3 id="h-${f.id}">${escapeHtml(f.title)}</h3>
            <p>${escapeHtml(f.blurb)}</p>
          </div>
          <div class="cells">${BRACKETS}<div><span>requests</span>${pad(f.requests.length)}</div><div><span>open</span>${pad(open)}</div><div><span>token</span>${pad(counts.auth + counts.admin)}</div></div>
        </header>
        <div class="ex-body">
          <ol class="ex-list">${rows}
          </ol>
          <aside class="ex-demo">
            <div class="term-bar"><span><b>example</b> · ${escapeHtml(ff.name)}</span><span>${DEMO_ACCESS[ff.access]}</span></div>
            <pre class="ex-curl">${curlHtml(ff)}</pre>${query}${example}
          </aside>
        </div>
      </section>`;
}

function renderExplorer(): string {
    const inputs = COLLECTION.map((f, i) => `<input class="ex-radio sr-only" type="radio" name="feature" id="f-${f.id}" aria-controls="p-${f.id}"${i === 0 ? ' checked' : ''}>`).join('');
    const nav = COLLECTION.map((f, i) => `<label for="f-${f.id}"><span class="no">${pad(i + 1)}</span><span class="t">${escapeHtml(f.title)}</span><i></i><span class="ct">${pad(f.requests.length)}</span></label>`).join('');
    return `
      <div class="explorer">${BRACKETS}
        ${inputs}
        <nav class="ex-nav" aria-label="Features">
          <div class="ex-nav-h"><span>features</span><span>${pad(COLLECTION.length)}</span></div>
          ${nav}
          <a class="ex-nav-f" href="${REPO}/tree/master/doc/collections/api-pphat-me">full collection · ${COLLECTION_TOTAL} requests ↗</a>
        </nav>
        <div class="ex-panels">${COLLECTION.map(renderFeature).join('')}
        </div>
      </div>`;
}

/* ---------------------------------------------------------------- styles -- */

const STYLES = /* css */ `
:root {
  --background: hsl(150 10% 93%); --foreground: hsl(200 20% 10%);
  --card: hsl(150 12% 96.5%); --primary: hsl(162 88% 26%); --accent: hsl(156 40% 89%);
  --ring: hsl(162 80% 32%); --muted: hsl(160 10% 89.5%); --muted-foreground: hsl(200 8% 38%);
  --border: hsl(160 8% 82%); --success: hsl(152 60% 36%); --warning: hsl(38 85% 42%); --danger: hsl(0 70% 45%);
  --code: hsl(212 24% 7%); --code-header: hsl(212 20% 10%); --code-border: hsl(212 14% 18%);
  --code-foreground: hsl(210 20% 90%); --code-muted: hsl(212 10% 56%);
  --sky: #38bdf8; --get: hsl(162 88% 26%); --post: hsl(199 89% 40%);
  --sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color-scheme: light;
}
.dark {
  --background: hsl(212 22% 6%); --foreground: hsl(210 20% 96%);
  --card: hsl(212 20% 9%); --primary: hsl(158 64% 52%); --accent: hsl(160 40% 13%);
  --ring: hsl(158 64% 52%); --muted: hsl(212 16% 13%); --muted-foreground: hsl(212 10% 66%);
  --border: hsl(212 14% 18%); --success: hsl(152 60% 50%); --warning: hsl(38 92% 60%);
  --danger: hsl(0 80% 66%);
  --get: hsl(158 64% 52%); --post: #38bdf8;
  color-scheme: dark;
}
@media (prefers-color-scheme: dark) {
  :root {
    --background: hsl(212 22% 6%); --foreground: hsl(210 20% 96%);
    --card: hsl(212 20% 9%); --primary: hsl(158 64% 52%); --accent: hsl(160 40% 13%);
    --ring: hsl(158 64% 52%); --muted: hsl(212 16% 13%); --muted-foreground: hsl(212 10% 66%);
    --border: hsl(212 14% 18%); --success: hsl(152 60% 50%); --warning: hsl(38 92% 60%);
  --danger: hsl(0 80% 66%);
    --get: hsl(158 64% 52%); --post: #38bdf8;
    color-scheme: dark;
  }
}
@property --lit { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --scan { syntax: "<number>"; inherits: true; initial-value: 0; }

* { box-sizing: border-box; }
html { scroll-behavior: smooth; scroll-padding-top: 80px; -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--background); color: var(--foreground); font: 15px/1.6 var(--sans); -webkit-font-smoothing: antialiased; }
a { color: inherit; text-decoration: none; }
code, pre, .mono { font-family: var(--mono); }
:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.container { position: relative; max-width: 72rem; margin: 0 auto; padding: 0 24px; }

/* corner brackets */
.br { position: absolute; width: 10px; height: 10px; border: 0 solid var(--muted-foreground); opacity: .55; pointer-events: none; }
.br.tl { top: -1px; left: -1px; border-top-width: 1px; border-left-width: 1px; }
.br.tr { top: -1px; right: -1px; border-top-width: 1px; border-right-width: 1px; }
.br.bl { bottom: -1px; left: -1px; border-bottom-width: 1px; border-left-width: 1px; }
.br.br- { bottom: -1px; right: -1px; border-bottom-width: 1px; border-right-width: 1px; }

.m { font: 700 10.5px var(--mono); letter-spacing: .06em; }
.m.GET { color: var(--get); } .m.POST { color: var(--post); }

/* ------------------------------------------------------------- navbar -- */
.nav-wrap { position: fixed; top: 16px; left: 0; right: 0; z-index: 50; display: flex; justify-content: center; pointer-events: none; animation: nav-enter .8s .15s both cubic-bezier(.2,.8,.2,1); }
@keyframes nav-enter { from { opacity: 0; transform: translateX(-160px); } }
.nav {
  position: relative; display: flex; align-items: stretch; height: 48px; pointer-events: auto;
  background: hsl(212 20% 9% / .95); border: 1px solid hsl(212 14% 18%); color: hsl(210 20% 96%);
  backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
  box-shadow: 0 12px 40px -18px rgb(0 0 0 / .7);
}
.nav .br { border-color: hsl(212 10% 66%); }
.nav a { position: relative; display: flex; align-items: center; gap: 8px; padding: 0 16px; font: 500 11.5px var(--mono); letter-spacing: .08em; text-transform: uppercase; color: hsl(212 10% 66%); transition: color .2s, background .2s; }
.nav a span { color: hsl(212 10% 46%); }
.nav a::after { content: ""; position: absolute; left: 50%; right: 50%; bottom: -1px; height: 2px; background: hsl(212 10% 66%); transition: left .25s, right .25s; }
.nav a:hover { color: hsl(210 20% 96%); }
.nav a:hover::after { left: 12px; right: 12px; }
.nav a[aria-current] { color: hsl(210 20% 96%); background: hsl(212 16% 13%); }
.nav a[aria-current]::after { left: 0; right: 0; background: hsl(158 64% 52%); }
.nav .div { width: 1px; margin: 10px 4px; background: hsl(212 14% 18%); }
.nav a.icon { padding: 0 14px; }
.nav a.icon::after { display: none; }
.nav a.icon:hover { background: hsl(212 16% 13%); }
.nav svg { width: 16px; height: 16px; }

/* --------------------------------------------------------------- hero -- */
.hero {
  position: relative; overflow: hidden; isolation: isolate;
  min-height: max(760px, min(100svh, 920px)); padding: 112px 0 56px;
  display: flex; flex-direction: column; justify-content: center;
  background: var(--background); color: var(--foreground);
}
.hero > .container { width: 100%; }
.hero::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: var(--border); }


/* rulers */
.ruler { position: absolute; z-index: -1; color: hsl(212 10% 66% / .3); font: 9.5px var(--mono); pointer-events: none; }
.ruler.r-left, .ruler.r-right { top: 0; bottom: 0; width: 28px;
  background:
    linear-gradient(currentColor 1px, transparent 1px) 0 0 / 12px 96px repeat-y,
    linear-gradient(currentColor 1px, transparent 1px) 0 0 / 6px 24px repeat-y; }
.ruler.r-left { left: 0; }
.ruler.r-right { right: 0; background-position: right 0 top 0, right 0 top 0; }
.ruler.r-top { top: 0; left: 0; right: 0; height: 28px;
  background:
    linear-gradient(90deg, currentColor 1px, transparent 1px) 0 0 / 96px 12px repeat-x,
    linear-gradient(90deg, currentColor 1px, transparent 1px) 0 0 / 24px 6px repeat-x; }
.ruler span { position: absolute; letter-spacing: .04em; }
.r-left span, .r-right span { left: 15px; margin-top: -6px; }
.r-right span { left: auto; right: 15px; }
.r-top span { top: 14px; margin-left: 4px; }

/* ------------------------------------------------------- flow stage -- */
.flow { position: relative; max-width: 1080px; margin: 0 auto; }
.fboard { position: relative; aspect-ratio: 1000 / 240; font-size: 13px; }
.fwires { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.fwires .lane { fill: none; stroke: var(--border); stroke-width: 1.2; }
.fwires .flow-q, .fwires .flow-s { fill: none; stroke-width: 1.4; stroke-dasharray: 1.5 9; stroke-linecap: round; animation: dash 1.2s linear infinite; }
.fwires .flow-q { stroke: var(--sky); stroke-opacity: .45; }
.fwires .flow-s { stroke: hsl(158 64% 52%); stroke-opacity: .4; }
@keyframes dash { to { stroke-dashoffset: -21; } }
.fwires .port { fill: var(--code); stroke: hsl(212 10% 66% / .5); stroke-width: 1; }
.pkt circle { fill: var(--sky); }
.pkt .halo { fill: hsl(199 89% 60% / .2); }
.pkt.res circle { fill: hsl(158 64% 52%); }
.pkt.res .halo { fill: hsl(158 64% 52% / .2); }

/* stage cards */
.fnode {
  position: absolute; top: 25%; height: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; text-align: center;
  border: 1px solid color-mix(in srgb, var(--sky) calc(var(--lit) * 40%), var(--border));
  background: hsl(212 20% 9% / .92); backdrop-filter: blur(6px);
  box-shadow: 0 0 calc(var(--lit) * 18px) -8px hsl(199 89% 60% / .28);
  animation: none ${CYCLE}s linear infinite;
}
/* scan effect, only while the request is on this stage: one sweep per visit, following the
   flow — left → right on the way out, right → left on the way back (see litFrames). */
.scan { position: absolute; inset: 0; z-index: 2; overflow: hidden; pointer-events: none; border-radius: inherit; opacity: var(--lit); }
.scan::before { /* faint scanline texture */
  content: ""; position: absolute; inset: 0;
  background: repeating-linear-gradient(to right, hsl(199 89% 60% / .035) 0 1px, transparent 1px 3px);
}
.scan > i { /* the sweeping band: bright dim line in the middle, faint glow on both sides */
  position: absolute; top: 0; bottom: 0; width: 40%; left: calc(var(--scan) * 140% - 40%);
  background: linear-gradient(to right, transparent, hsl(199 89% 60% / .04) 35%, hsl(199 89% 60% / .14) 48.5%, hsl(199 89% 70% / .55) 50%, hsl(199 89% 60% / .14) 51.5%, hsl(199 89% 60% / .04) 65%, transparent);
}
.fnode.edge .scan { border-radius: 50%; }
.fn-h { position: absolute; top: 8px; left: 10px; right: 10px; display: flex; justify-content: space-between; align-items: center; font: 10px var(--mono); color: var(--muted-foreground); }
.fn-dot { width: 6px; height: 6px; background: color-mix(in srgb, var(--sky) calc(var(--lit) * 100%), hsl(212 14% 24%)); }
.fn-i svg { display: block; width: 26px; height: 26px; margin-bottom: 4px; fill: none; stroke: color-mix(in srgb, var(--sky) calc(var(--lit) * 100%), var(--muted-foreground)); stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.fnode b { font: 600 13px var(--mono); letter-spacing: .02em; }
.fnode small { font: 10.5px var(--mono); color: var(--muted-foreground); }
.skip { position: absolute; inset: 0; display: grid; place-items: center; background: hsl(212 22% 6% / .9); font: 600 10px var(--mono); letter-spacing: .16em; text-transform: uppercase; color: var(--muted-foreground); opacity: 0; animation: none ${CYCLE}s linear infinite both; }
.skip::before { content: ""; position: absolute; left: 12%; right: 12%; top: 50%; border-top: 1px dashed hsl(212 10% 66% / .35); transform: translateY(-10px); }

/* the edge hub */
.fnode.edge { top: 20%; height: auto; aspect-ratio: 1; border: 0; background: none; box-shadow: none; backdrop-filter: none; }
.hub-core {
  position: absolute; inset: 0; border-radius: 50%; display: grid; place-items: center; align-content: center; gap: 3px;
  background: radial-gradient(circle at 50% 40%, hsl(212 20% 12%), hsl(212 22% 7%));
  border: 1px solid color-mix(in srgb, var(--sky) calc(var(--lit) * 45%), hsl(158 64% 52% / .35));
  box-shadow: 0 0 0 6px hsl(158 64% 52% / .04), 0 0 60px -6px hsl(158 64% 52% / .3), inset 0 0 24px hsl(158 64% 52% / .08);
}
.hub-core .logo { color: hsl(158 64% 52%); width: 34%; height: auto; }
.hub-core small { font: 600 9px var(--mono); letter-spacing: .14em; text-transform: uppercase; color: var(--muted-foreground); }
.hub-core small.colo { font-weight: 400; letter-spacing: .06em; text-transform: none; opacity: .7; }
.hub-glow { position: absolute; inset: -30%; border-radius: 50%; background: hsl(158 64% 52% / .1); filter: blur(28px); animation: pulse-slow 3s ease-in-out infinite; z-index: -1; }
.orbit { position: absolute; border-radius: 50%; border: 1px dashed hsl(212 10% 66% / .25); animation: spin 28s linear infinite; }
.orbit.o1 { inset: -12%; }
.orbit.o2 { inset: -26%; border-style: dotted; animation-duration: 46s; animation-direction: reverse; }
.orbit i { position: absolute; top: -2px; left: 50%; width: 4px; height: 4px; margin-left: -2px; border-radius: 50%; background: hsl(212 10% 66% / .6); }
@keyframes spin { to { transform: rotate(1turn); } }
@keyframes pulse-slow { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
.mw { position: absolute; top: calc(100% + 26px); left: 50%; transform: translateX(-50%); display: flex; gap: 4px; }
.mw span { padding: 2px 6px; font: 10px var(--mono); border: 1px solid color-mix(in srgb, var(--sky) calc(var(--lit) * 70%), var(--code-border)); color: color-mix(in srgb, var(--sky) calc(var(--lit) * 100%), var(--code-muted)); background: var(--code); animation: none ${CYCLE}s linear infinite; }

/* trace panel */
.trace { position: relative; margin-top: 40px; border: 1px solid var(--code-border); background: hsl(212 24% 7% / .92); backdrop-filter: blur(8px); }
.trace-h { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 9px 16px; border-bottom: 1px solid var(--code-border); background: var(--code-header); font: 11px var(--mono); color: var(--code-muted); }
.trace-h > span > b { color: hsl(158 64% 52%); font-weight: 400; }
.tabs { display: flex; gap: 4px; flex-wrap: wrap; }
.tab { padding: 2px 8px; border: 1px solid color-mix(in srgb, var(--sky) calc(var(--lit) * 60%), var(--code-border)); color: color-mix(in srgb, var(--code-foreground) calc(var(--lit) * 100%), var(--code-muted)); animation: none ${CYCLE}s linear infinite; }
.tab b { font-weight: 500; color: color-mix(in srgb, var(--sky) calc(var(--lit) * 100%), var(--code-muted)); }
.trace-cols { display: grid; grid-template-columns: 1fr 1fr; padding: 8px 16px 0; font: 9.5px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--code-muted); }
.trace-b { position: relative; height: 128px; }
.tblock { position: absolute; inset: 0; display: grid; grid-template-columns: 1fr 1fr; opacity: 0; animation: none ${CYCLE}s linear infinite both; }
.tcol { list-style: none; margin: 0; padding: 6px 16px 10px; min-width: 0; }
.tcol + .tcol { border-left: 1px dashed var(--code-border); }
.tcol li { display: grid; grid-template-columns: 20px 14px 50px minmax(0, 1fr); gap: 6px; align-items: baseline; height: 22px; font: 11.5px var(--mono); color: var(--code-foreground); white-space: nowrap; opacity: 0; animation: none ${CYCLE}s linear infinite both; }
.tcol .n { font-size: 10px; color: var(--code-muted); }
.tcol .d { color: var(--sky); }
.tcol li.res .d { color: hsl(158 64% 52%); }
.tcol .w { color: var(--code-muted); }
.tcol .t { overflow: hidden; text-overflow: ellipsis; }
.tcol em { font-style: normal; color: var(--sky); }
.tcol b { font-weight: 600; color: var(--sky); }
.tcol s { text-decoration: none; color: hsl(158 64% 52%); }
.tcol i { font-style: normal; color: var(--warning); }
.tcol i.hit { color: hsl(158 64% 52%); }
.tcol code { font-size: 11px; color: hsl(38 92% 72%); }
.tcol li.skipped .t { color: var(--code-muted); text-decoration: line-through; text-decoration-color: hsl(212 10% 66% / .4); }

/* call to action */
.cta { display: flex; justify-content: center; margin-top: 40px; }
.cta-btn {
  position: relative; display: inline-flex; align-items: stretch; height: 48px;
  background: hsl(210 20% 96%); color: hsl(212 22% 6%); border: 1px solid hsl(210 20% 96%);
  font: 600 13px var(--mono); letter-spacing: .02em; transition: background .2s, color .2s, box-shadow .2s;
  box-shadow: 0 0 0 0 hsl(158 64% 52% / 0);
}
.cta-btn .br { border-color: hsl(210 20% 96%); opacity: 1; top: -6px; left: -6px; }
.cta-btn .br.tr { left: auto; right: -6px; } .cta-btn .br.bl { top: auto; bottom: -6px; }
.cta-btn .br.br- { top: auto; left: auto; right: -6px; bottom: -6px; }
.cta-btn > span { display: flex; align-items: center; white-space: nowrap; }
.cta-dot { width: 40px; justify-content: center; border-right: 1px solid hsl(212 22% 6% / .15); }
.cta-dot::before { content: ""; width: 7px; height: 7px; background: hsl(162 88% 30%); }
.cta-label { padding: 0 18px; }
.cta-url { padding: 0 16px; border-left: 1px solid hsl(212 22% 6% / .15); font-weight: 500; color: hsl(212 10% 35%); }
.cta-btn:hover { background: transparent; color: hsl(210 20% 96%); box-shadow: 0 0 40px -8px hsl(158 64% 52% / .45); }
.cta-btn:hover .cta-dot, .cta-btn:hover .cta-url { border-color: hsl(212 14% 22%); }
.cta-btn:hover .cta-dot::before { background: hsl(158 64% 52%); }
.cta-btn:hover .cta-url { color: var(--sky); }

/* readout strip */
.readout { position: relative; display: flex; flex-wrap: wrap; justify-content: center; margin: 32px auto 0; width: fit-content; max-width: 100%; border: 1px solid var(--border); background: hsl(212 20% 9% / .8); backdrop-filter: blur(8px); }
.readout div { padding: 9px 16px; border-left: 1px solid var(--border); font: 12px var(--mono); }
.readout div:first-of-type { border-left: 0; }
.readout dt { display: inline; color: var(--muted-foreground); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; margin-right: 8px; }
.readout dd { display: inline; margin: 0; }
.readout .base dd em { font-style: normal; color: var(--sky); }

/* ------------------------------------------------------------ sections -- */
section.block { position: relative; padding: 96px 0; border-bottom: 1px solid var(--border); }
section.block.ruled::before, section.block.ruled::after { content: ""; position: absolute; top: 0; bottom: 0; width: 14px; color: hsl(212 10% 50% / .3);
  background: linear-gradient(currentColor 1px, transparent 1px) 0 0 / 12px 96px repeat-y, linear-gradient(currentColor 1px, transparent 1px) 0 0 / 6px 24px repeat-y; }
section.block.ruled::before { left: 0; }
section.block.ruled::after { right: 0; transform: scaleX(-1); }
.kicker { font: 500 12px var(--mono); color: var(--muted-foreground); letter-spacing: .04em; }
.kicker b { color: var(--primary); font-weight: 500; }
h2 { margin: 10px 0 12px; font-size: clamp(28px, 4vw, 40px); line-height: 1.1; letter-spacing: -.03em; font-weight: 700; }
.intro { margin: 0; max-width: 560px; color: var(--muted-foreground); font-size: 16px; }
.sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; flex-wrap: wrap; margin-bottom: 36px; }
.cells { display: flex; border: 1px solid var(--border); position: relative; }
.cells div { padding: 8px 14px; border-left: 1px solid var(--border); font: 12px var(--mono); }
.cells div:first-of-type { border-left: 0; }
.cells span { display: block; font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--muted-foreground); }

/* quickstart */
.qs { display: grid; grid-template-columns: 1.3fr 1fr; gap: 1px; background: var(--border); border: 1px solid var(--border); position: relative; }
.term { background: var(--code); color: var(--code-foreground); min-width: 0; }
.term-bar { display: flex; justify-content: space-between; padding: 10px 16px; border-bottom: 1px solid var(--code-border); background: var(--code-header); font: 11px var(--mono); color: var(--code-muted); }
.term-bar b { color: var(--code-foreground); font-weight: 500; }
.term pre { margin: 0; padding: 20px; font-size: 13px; line-height: 1.85; overflow-x: auto; }
.c { color: var(--code-muted); } .k { color: hsl(158 64% 52%); } .s { color: var(--sky); } .f { color: hsl(38 92% 65%); }
.facts { display: grid; grid-template-rows: repeat(3, 1fr); gap: 1px; background: var(--border); }
.fact { padding: 20px 22px; background: var(--card); }
.fact h3 { margin: 0 0 6px; display: flex; gap: 10px; align-items: baseline; font-size: 15px; font-weight: 600; letter-spacing: -.01em; }
.fact h3 span { font: 500 11px var(--mono); color: var(--muted-foreground); }
.fact p { margin: 0; color: var(--muted-foreground); font-size: 14px; }
.fact code, .chip { font-size: 12px; padding: 1px 6px; background: var(--muted); border: 1px solid var(--border); }

/* feature explorer */
.m.PUT, .m.PATCH { color: var(--warning); } .m.DELETE { color: var(--danger); }
.wide { padding: 0 24px; }
@media (min-width: 1312px) { .wide { padding: 0 48px; } }
.explorer { position: relative; display: grid; grid-template-columns: 260px minmax(0, 1fr); height: calc(100svh - 112px); min-height: 620px; max-height: 1100px; border: 1px solid var(--border); background: var(--border); gap: 1px; }
.ex-nav { display: flex; flex-direction: column; min-height: 0; overflow-y: auto; background: var(--card); scrollbar-width: none; }
.ex-nav-h, .ex-sub { display: flex; justify-content: space-between; font: 500 10px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--muted-foreground); }
.ex-nav-h { padding: 14px 18px 10px; border-bottom: 1px dashed var(--border); }
.ex-nav label { position: relative; display: flex; align-items: baseline; gap: 10px; padding: 11px 18px; cursor: pointer; font-size: 14px; color: var(--muted-foreground); transition: background .15s, color .15s; }
.ex-nav label::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: var(--primary); opacity: 0; }
.ex-nav label:hover { color: var(--foreground); background: var(--muted); }
.ex-nav .no { font: 11px var(--mono); }
.ex-nav .t { font-weight: 500; }
.ex-nav label i { flex: 1; border-bottom: 1px dotted var(--border); transform: translateY(-3px); }
.ex-nav .ct { font: 11px var(--mono); }
.ex-nav-f { margin-top: auto; padding: 14px 18px; border-top: 1px dashed var(--border); font: 11px var(--mono); color: var(--muted-foreground); }
.ex-nav-f:hover { color: var(--foreground); }
.ex-panels { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--card); }
.ex-panel { display: none; flex-direction: column; flex: 1; min-height: 0; }
.ex-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; flex-wrap: wrap; padding: 22px 24px 20px; border-bottom: 1px dashed var(--border); }
.ex-head h3 { margin: 6px 0 4px; font-size: 22px; letter-spacing: -.02em; }
.ex-head p { margin: 0; color: var(--muted-foreground); font-size: 14px; }
.ex-body { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
@media (min-width: 1600px) { .ex-body { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); } }
.ex-list { list-style: none; margin: 0; padding: 8px 0; min-height: 0; overflow-y: auto; border-right: 1px solid var(--border); scrollbar-width: thin; scrollbar-color: var(--border) transparent; }
.ex-list li { position: relative; display: grid; grid-template-columns: 52px minmax(0, 1fr) auto; gap: 0 10px; align-items: baseline; padding: 9px 20px; transition: background .15s; }
.ex-list li::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: var(--sky); opacity: 0; }
.ex-list li:hover { background: var(--muted); }
.ex-list li.is-featured { background: var(--muted); }
.ex-list li.is-featured::before { opacity: 1; }
.rq { min-width: 0; }
.rq code { display: block; font-size: 12.5px; overflow-wrap: break-word; }
.rq .pre { color: var(--muted-foreground); opacity: .7; }
.rq .nm { display: block; margin-top: 1px; font-size: 12.5px; color: var(--foreground); opacity: .85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rq .nm i { font-style: normal; color: var(--muted-foreground); }
.acc { padding: 0 5px; font: 600 9.5px var(--mono); letter-spacing: .08em; text-transform: uppercase; border: 1px solid currentColor; }
.acc.auth { color: var(--warning); } .acc.admin { color: var(--danger); } .acc.optional { color: var(--muted-foreground); }
.ex-demo { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--code); color: var(--code-foreground); overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--code-border) transparent; }
.ex-demo .term-bar { position: sticky; top: 0; z-index: 1; }
.ex-curl, .ex-json { margin: 0; padding: 16px 18px; font-size: 12px; line-height: 1.75; }
.ex-curl { white-space: pre-wrap; overflow-wrap: anywhere; }
.ex-json { overflow-x: auto; scrollbar-width: thin; scrollbar-color: var(--code-border) transparent; }
.ex-sub { padding: 10px 18px 0; border-top: 1px dashed var(--code-border); color: var(--code-muted); }
.ex-sub s { text-decoration: none; color: hsl(158 64% 52%); }
.ex-q { margin: 0; padding: 8px 18px 14px; }
.ex-q div { display: grid; grid-template-columns: 120px 1fr; gap: 10px; padding: 4px 0; font-size: 12px; }
.ex-q dt { font-family: var(--mono); color: var(--sky); }
.ex-q dt b { font-weight: 400; color: var(--code-muted); }
.ex-q dd { margin: 0; color: var(--code-muted); }
.ex-note { margin: 0; padding: 10px 18px 18px; font-size: 13px; color: var(--code-muted); }
.jk { color: var(--code-foreground); } .js { color: var(--sky); } .jn { color: hsl(38 92% 65%); } .jl { color: hsl(158 64% 52%); }
${COLLECTION.map((f) => `#f-${f.id}:checked ~ .ex-panels #p-${f.id} { display: flex; }
#f-${f.id}:checked ~ .ex-nav label[for="f-${f.id}"] { color: var(--foreground); background: var(--muted); }
#f-${f.id}:checked ~ .ex-nav label[for="f-${f.id}"]::before { opacity: 1; }
#f-${f.id}:checked ~ .ex-nav label[for="f-${f.id}"] .no { color: var(--primary); }
#f-${f.id}:focus-visible ~ .ex-nav label[for="f-${f.id}"] { outline: 2px solid var(--ring); outline-offset: -2px; }`).join('\n')}

/* llms */
.two { display: grid; grid-template-columns: 1fr 1.2fr; gap: 48px; align-items: start; }
.links { border: 1px solid var(--border); position: relative; }
.links a { display: grid; grid-template-columns: 34px 1fr auto; align-items: center; padding: 14px 18px; border-top: 1px solid var(--border); font: 13px var(--mono); background: var(--card); transition: background .15s; }
.links a:first-of-type { border-top: 0; }
.links a span { color: var(--muted-foreground); font-size: 11px; }
.links a em { font-style: normal; color: var(--muted-foreground); font-size: 12px; }
.links a:hover { background: var(--muted); }
.links a:hover em { color: var(--foreground); }

/* ------------------------------------------------------------- footer -- */
footer { position: relative; overflow: hidden; padding-top: 88px; }
.eof { display: flex; align-items: flex-end; justify-content: space-between; gap: 32px; flex-wrap: wrap; margin-bottom: 48px; }
.eof h2 { margin-bottom: 18px; }
.eof-cmd { display: flex; align-items: center; gap: 10px; width: min(560px, 100%); padding: 14px 18px; background: var(--code); border: 1px solid var(--code-border); color: var(--code-foreground); font: 13px var(--mono); overflow-x: auto; white-space: nowrap; }
.eof-cmd b { color: hsl(158 64% 52%); font-weight: 400; }
.eof-cmd em { font-style: normal; color: var(--sky); }
.btns { display: flex; gap: 10px; }
.btn { display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 18px; font: 500 13px var(--mono); border: 1px solid var(--foreground); transition: opacity .15s, background .15s; }
.btn.solid { background: var(--foreground); color: var(--background); }
.btn.solid:hover { opacity: .85; }
.btn.ghost:hover { background: var(--muted); }
.btn svg { width: 16px; height: 16px; }
.fgrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: var(--border); border: 1px solid var(--border); position: relative; }
.fcell { background: var(--background); }
.fcell h4 { margin: 0; padding: 12px 18px; border-bottom: 1px dashed var(--border); font: 500 11px var(--mono); letter-spacing: .1em; text-transform: uppercase; color: var(--muted-foreground); }
.fcell ul { list-style: none; margin: 0; padding: 10px 0; }
.fcell li a { display: flex; justify-content: space-between; padding: 7px 18px; font-size: 14px; transition: background .15s; }
.fcell li a:hover { background: var(--muted); }
.fcell li a span { color: var(--muted-foreground); font-family: var(--mono); }
.author { display: flex; gap: 14px; align-items: center; padding: 18px; }
.avatar { position: relative; flex: none; width: 56px; height: 56px; background: var(--muted); }
.avatar img { display: block; width: 100%; height: 100%; object-fit: cover; filter: grayscale(1); opacity: .8; transition: filter .5s, opacity .5s; }
.author:hover .avatar img, .author:focus-visible .avatar img { filter: none; opacity: 1; }
.avatar .br { margin: -4px; }
.author b { display: block; font-size: 15px; }
.author small { display: block; color: var(--muted-foreground); font-size: 13px; }
.author em { font: normal 12px var(--mono); color: var(--muted-foreground); }
.author:hover em { color: var(--foreground); }
.status { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding: 18px 0; font: 11.5px var(--mono); color: var(--muted-foreground); }
.status i { display: inline-block; width: 7px; height: 7px; margin-right: 8px; background: var(--primary); vertical-align: 1px; }
.wordmark { margin: 8px 0 -0.06em; font: 800 clamp(2.5rem, 12.4vw, 14rem)/.8 var(--mono); letter-spacing: -.06em; color: var(--muted); text-align: center; user-select: none; white-space: nowrap; }

/* --------------------------------------------------------- responsive -- */
@media (max-width: 900px) {
  .nav a:not(.icon) span { display: none; }
  .ruler span { display: none; }
  .hero { min-height: 0; padding-top: 96px; }
  .fboard { aspect-ratio: auto; display: grid; gap: 22px; }
  .fwires { display: none; }
  .fnode { position: relative; top: auto; left: auto !important; width: auto !important; height: 96px; }
  .fnode + .fnode::after { content: ""; position: absolute; left: 50%; top: -23px; height: 22px; border-left: 1px dashed var(--sky); opacity: .5; }
  .fnode.edge { width: 140px !important; margin: 36px auto 96px; height: auto; }
  .fnode.edge + .fnode::after { top: -23px; height: 22px; }
  .mw { top: calc(100% + 30px); }
  .trace-cols { display: none; }
  .trace-b { height: 300px; }
  .tblock { grid-template-columns: 1fr; align-content: start; }
  .tcol + .tcol { border-left: 0; border-top: 1px dashed var(--code-border); }
  .tcol li { height: auto; min-height: 22px; white-space: normal; grid-template-columns: 20px 14px 48px minmax(0, 1fr); }
  .readout .base { flex-basis: 100% !important; }
  .qs, .two { grid-template-columns: 1fr; }
  .fgrid { grid-template-columns: 1fr; }
  .wide { padding: 0 16px; }
  .explorer { height: auto; min-height: 0; max-height: none; }
  .explorer, .ex-body { grid-template-columns: 1fr; }
  .ex-demo { max-height: 560px; }
  .ex-nav { flex-direction: row; overflow-x: auto; scrollbar-width: none; }
  .ex-nav-h, .ex-nav-f, .ex-nav label i { display: none; }
  .ex-nav label { flex: none; padding: 12px 14px; }
  .ex-nav label::before { top: auto; left: 0; right: 0; width: auto; height: 2px; }
  .ex-list { max-height: 420px; border-right: 0; border-bottom: 1px solid var(--border); }
  .ex-list li { grid-template-columns: 46px minmax(0, 1fr) auto; padding: 9px 16px; }
}
@media (max-width: 640px) {
  .nav a:not(.icon):not([aria-current]) { display: none; }
  .readout { width: 100%; }
  .cta-btn { font-size: 12px; }
  .cta-dot { width: 34px; }
  .cta-label { padding: 0 12px; }
  .cta-url { padding: 0 12px; }
  .readout div { flex: 1 1 50%; border-left: 0; border-top: 1px solid var(--border); }
  .cells { flex-wrap: wrap; }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation: none !important; transition: none !important; }
  .pkt { display: none; }
  .tblock:first-child, .tblock:first-child li { opacity: 1; }
  .tab:first-child { --lit: 1; }
}

${flowKeyframes()}
`;

/* ---------------------------------------------------------------- render -- */

const GITHUB_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.29-1.69-1.29-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>';

/**
 * @description Render the API landing page
 * @param { HomeViewProps } props Version and serving data center
 * @returns { string } Complete HTML document
 */
export function renderHome({ version, colo }: HomeViewProps): string {
    const v = escapeHtml(version);
    const edge = colo ? escapeHtml(colo) : 'auto';
    const year = new Date().getUTCFullYear();

    const listed = COLLECTION.reduce((n, f) => n + f.requests.length, 0);
    const openCount = COLLECTION.reduce((n, f) => n + f.requests.filter((r) => r.access === 'public' || r.access === 'optional').length, 0);

    const llms = LLMS_LINKS.map((l, i) => `<a href="${API}${l.href}"><span>${pad(i + 1)}</span>${l.href}<em>${l.note} →</em></a>`).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${SEO_TITLE}</title>
<meta name="description" content="${escapeHtml(SEO_DESCRIPTION)}">
<link rel="canonical" href="${SITE}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="author" content="Sophat LEAT (PPhat)">
<meta name="theme-color" content="#0c1117">
<meta name="color-scheme" content="light dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="api.pphat.me">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="${SITE}">
<meta property="og:title" content="${SEO_TITLE}">
<meta property="og:description" content="${escapeHtml(SEO_DESCRIPTION)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${SEO_TITLE}">
<meta name="twitter:description" content="${escapeHtml(SEO_DESCRIPTION)}">
<link rel="alternate" type="text/plain" title="llms.txt" href="${API}/llms.txt">
<script type="application/ld+json">${jsonLd(STRUCTURED_DATA)}</script>
<link rel="icon" href="${FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
<style>${STYLES}</style>
</head>
<body>

<div class="nav-wrap">
  <nav class="nav" aria-label="Primary">${BRACKETS}
    <a href="#top" aria-current="page"><span>01</span>Home</a>
    <a href="#quickstart"><span>02</span>Start</a>
    <a href="#endpoints"><span>03</span>Endpoints</a>
    <a href="#llms"><span>04</span>LLMs</a>
    <i class="div"></i>
    <a class="icon" href="${REPO}" aria-label="Source on GitHub">${GITHUB_ICON}</a>
    <a class="icon" href="https://pphat.me" aria-label="pphat.me">${logo(16, '')}</a>
  </nav>
</div>

<header class="hero dark" id="top">
  ${renderRulers()}

  <h1 class="sr-only">api.pphat.me — the REST API behind pphat.me</h1>
  <p class="sr-only">Articles, projects, profile content and an AI assistant, served as JSON from Cloudflare Workers.</p>

  <div class="container">
    <div class="flow">
      <div class="fboard" aria-hidden="true">${renderFlowWires()}${renderFlowNodes(edge)}</div>
      ${renderTrace()}
    </div>

    <div class="cta">
      <a class="cta-btn" href="https://pphat.me">${BRACKETS}<span class="cta-dot"></span><span class="cta-label">The Realwork Cooked</span><span class="cta-url">pphat.me ↗</span></a>
    </div>

    <dl class="readout">${BRACKETS}
      <div class="base"><dt>base</dt><dd>https://api.pphat.me<em>/v1/api</em></dd></div>
      <div><dt>rev</dt><dd>v${v}</dd></div>
      <div><dt>format</dt><dd>json</dd></div>
      <div><dt>license</dt><dd>MIT</dd></div>
    </dl>
  </div>
</header>

<main>
  <section class="block ruled" id="quickstart">
    <div class="container">
      <div class="sec-head">
        <div>
          <div class="kicker"><b>//</b> quickstart</div>
          <h2>One request away.</h2>
          <p class="intro">Public content needs no key. Everything speaks JSON, and protected routes take a Bearer token.</p>
        </div>
        <div class="cells">${BRACKETS}<div><span>auth</span>jwt · oauth</div><div><span>runtime</span>workers</div><div><span>db</span>turso</div></div>
      </div>
      <div class="qs">${BRACKETS}
        <div class="term">
          <div class="term-bar"><span><b>bash</b> · quickstart.sh</span><span>3 commands</span></div>
<pre><span class="c"># 01 · public content needs no credentials</span>
<span class="k">curl</span> <span class="s">https://api.pphat.me/v1/api/services/public</span>

<span class="c"># 02 · protected routes take a Bearer token</span>
<span class="k">curl</span> <span class="s">https://api.pphat.me/v1/api/auth/me</span> \\
  <span class="f">-H</span> <span class="s">"Authorization: Bearer $TOKEN"</span>

<span class="c"># 03 · machine-readable summary for LLMs</span>
<span class="k">curl</span> <span class="s">https://api.pphat.me/llms.txt</span></pre>
        </div>
        <div class="facts">
          <div class="fact"><h3><span>01</span>JSON in, JSON out</h3><p>Send <code>Content-Type: application/json</code>. Lists accept <code>page</code>, <code>limit</code>, <code>search</code> and <code>sort</code>.</p></div>
          <div class="fact"><h3><span>02</span>Authentication</h3><p>Sign in with GitHub, Google or email, then send the JWT as <code>Authorization: Bearer</code>. Content writes are admin-only.</p></div>
          <div class="fact"><h3><span>03</span>Fair use</h3><p>Requests under <code>/v1/api</code> are rate-limited per client, and public reads are cached at the edge.</p></div>
        </div>
      </div>
    </div>
  </section>

  <section class="block" id="endpoints">
    <div class="container">
      <div class="sec-head">
        <div>
          <div class="kicker"><b>//</b> endpoints</div>
          <h2>What you can ask for.</h2>
          <p class="intro">Real requests from the API collection. Pick a feature to see its routes, who can call them, and a worked example.</p>
        </div>
        <div class="cells">${BRACKETS}<div><span>features</span>${pad(COLLECTION.length)}</div><div><span>listed</span>${pad(listed)}</div><div><span>open</span>${pad(openCount)}</div></div>
      </div>
    </div>
    <div class="wide">${renderExplorer()}
    </div>
  </section>

  <section class="block ruled" id="llms">
    <div class="container two">
      <div>
        <div class="kicker"><b>//</b> llms.txt</div>
        <h2>Readable by machines.</h2>
        <p class="intro">Every public page on pphat.me has a plain-text twin for language models, built from the same published content.</p>
      </div>
      <div class="links">${BRACKETS}${llms}</div>
    </div>
  </section>
</main>

<footer>
  <div class="container">
    <div class="eof">
      <div>
        <div class="kicker"><b>//</b> eof</div>
        <h2>Start with one request.</h2>
        <div class="eof-cmd"><b>$</b> curl <em>https://api.pphat.me/v1/api/services/public</em></div>
      </div>
      <div class="btns">
        <a class="btn solid" href="${REPO}#readme">Read the docs →</a>
        <a class="btn ghost" href="${REPO}">${GITHUB_ICON}GitHub</a>
      </div>
    </div>

    <div class="fgrid">${BRACKETS}
      <div class="fcell"><h4>[01] api</h4><ul>
        <li><a href="#quickstart">Quickstart <span>→</span></a></li>
        <li><a href="#endpoints">Endpoints <span>→</span></a></li>
        <li><a href="${API}/llms.txt">llms.txt <span>→</span></a></li>
      </ul></div>
      <div class="fcell"><h4>[02] source</h4><ul>
        <li><a href="${REPO}">Repository <span>↗</span></a></li>
        <li><a href="${REPO}/blob/master/SECURITY.md">Security policy <span>↗</span></a></li>
        <li><a href="${REPO}/blob/master/CONTRIBUTING.md">Contributing <span>↗</span></a></li>
      </ul></div>
      <div class="fcell"><h4>[03] created by</h4>
        <a class="author" href="https://pphat.me" rel="author">
          <span class="avatar"><img src="https://pphat.me/assets/avatars/kampot-2.webp" alt="Sophat LEAT (PPhat)" width="56" height="56" loading="lazy" decoding="async">${BRACKETS}</span>
          <span><b><span class="sr-only">Sophat LEAT (</span>PPhat<span class="sr-only">)</span></b><small>Senior Front End Developer</small><em>pphat.me ↗</em></span>
        </a>
      </div>
    </div>

    <div class="status"><span><i></i>api.pphat.me · rev v${v} · license MIT</span><span>© ${year} PPhat</span></div>
  </div>
  <div class="wordmark" aria-hidden="true">DEVELOPMENT</div>
</footer>

</body>
</html>`;
}
