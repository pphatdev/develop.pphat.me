/**
 * Story 1 (Website portal): the agents build a client portal inside a browser window.
 * Planner drags in the site header and the portal pages, Designer draws the hero and drops
 * the brand colour on its button, Builder writes the headline and publishes: the address bar
 * turns from a local preview into the live URL.
 *
 * Cursors go back to rest while the headline types, so they never sit on it.
 */

import type { CSSProperties } from 'react';
import { AGENT_PORTAL } from '../../content';
import { baseScene, box, Burst, scriptKit, u, type BaseScene, type Chip, type Story } from './engine';

const { tasks, blocks, portal, brief, done, label } = AGENT_PORTAL;

interface Scene extends BaseScene {
    header: boolean;
    hero: 'none' | 'drawing' | 'placed';
    heroW: number;
    heroH: number;
    typed: number;
    caret: boolean;
    cards: boolean;
    brand: boolean;
    published: boolean;
}

/** Board units (1000 × 625). The browser window: a tab strip, a toolbar, then the page. */
const G = {
    browser: { x: 60, y: 22, w: 880, h: 458 },
    /** Tab strip and toolbar heights, from the window's top. */
    chrome: { tabs: 30, bar: 40 },
    header: { x: 80, y: 112, w: 840, h: 48 },
    hero: { x: 80, y: 176, w: 840, h: 148 },
    /** Inside the hero, from its top-left. */
    title: { x: 28, y: 26 },
    sub: { x: 28, y: 72, w: 420 },
    cta: { x: 28, y: 96, w: 124, h: 32 },
    art: { x: 600, y: 18, w: 220, h: 112 },
    cards: { x: 80, y: 340, w: 840, h: 124 },
    grab: { header: { x: 40, y: 24 }, cards: { x: 40, y: 30 }, swatch: { x: 24, y: 24 } },
    swatch: 48,
} as const;

const DOCK: Chip<Scene>[] = [
    { key: 'header', label: blocks.header, x: 150, w: 104, used: (s) => s.header },
    { key: 'cards', label: blocks.cards, x: 266, w: 132, used: (s) => s.cards },
    { key: 'swatch', label: blocks.swatch, x: 410, w: 146, swatch: true, used: (s) => s.brand },
];

const ctaCenter = { x: G.hero.x + G.cta.x + G.cta.w / 2, y: G.hero.y + G.cta.y + G.cta.h / 2 };
/** The Publish button sits at the right of the toolbar, under the tab strip. */
const publishCenter = { x: G.browser.x + G.browser.w - 48, y: G.browser.y + G.chrome.tabs + G.chrome.bar / 2 };
const TYPE_MS = 40;

const LOOP_MS = 17500;

const START: Scene = {
    ...baseScene(),
    header: false,
    hero: 'none',
    heroW: 0,
    heroH: 0,
    typed: 0,
    caret: false,
    cards: false,
    brand: false,
    published: false,
};

const FINAL: Scene = {
    ...START,
    task: tasks.length,
    header: true,
    hero: 'placed',
    heroW: G.hero.w,
    heroH: G.hero.h,
    typed: portal.headline.length,
    cards: true,
    brand: true,
    published: true,
};

function script() {
    const { ev, add, cur, set, park, rest, task, drag, type, finish } = scriptKit<Scene>(tasks, DOCK);

    // 1. Planner drags the site header in.
    add(0, task(0));
    drag('planner', 'header', 0, { x: G.header.x + G.grab.header.x, y: G.header.y + G.grab.header.y }, { header: true });

    // 2. Designer draws the hero, corner to corner.
    add(2000, task(1), park('planner'), cur('designer', { x: G.hero.x, y: G.hero.y, dur: 800 }));
    add(2850, cur('designer', { pressed: true }), set({ hero: 'drawing', heroW: 0, heroH: 0 }));
    add(2950, cur('designer', { x: G.hero.x + G.hero.w, y: G.hero.y + G.hero.h, dur: 1100 }), set({ heroW: G.hero.w, heroH: G.hero.h }));
    add(4100, cur('designer', { pressed: false }), set({ hero: 'placed' }));

    // 3. Builder clicks into the hero, goes back to rest, and the headline types itself.
    add(4300, task(2), park('designer'), cur('builder', { x: G.hero.x + G.title.x, y: G.hero.y + G.title.y + 14, dur: 800 }));
    add(5150, cur('builder', { pressed: true }), set({ caret: true }));
    add(5300, cur('builder', { pressed: false }));
    add(5400, rest('builder'));
    const typed = type(5300, portal.headline.length, 'typed', TYPE_MS);
    add(typed + 150, set({ caret: false }));

    // 4. Planner drags the portal pages in; the cards cascade.
    add(7200, task(3), park('builder'));
    drag('planner', 'cards', 7200, { x: G.cards.x + G.grab.cards.x, y: G.cards.y + G.grab.cards.y }, { cards: true });

    // 5. Designer drops the brand colour on the hero's button.
    add(9400, task(4), park('planner'));
    drag('designer', 'swatch', 9400, ctaCenter, { brand: true });

    // 6. Builder presses Publish: sparkles, the address bar goes live.
    add(11600, task(5), park('designer'), cur('builder', { ...publishCenter, dur: 900 }));
    add(12550, cur('builder', { pressed: true }), set({ published: true, burst: true }));
    add(12700, cur('builder', { pressed: false }));
    add(13750, set({ burst: false }));

    finish(13900, LOOP_MS);
    return ev;
}

/** A 16 × 16 toolbar glyph, stroked. */
function BrowserIcon({ d, dim }: { d: string; dim?: boolean }) {
    return (
        <svg className={`ab-icon${dim ? ' is-dim' : ''}`} viewBox="0 0 16 16" aria-hidden="true">
            <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function Header({ style, className = '' }: { style?: CSSProperties; className?: string }) {
    return (
        <div className={`ab-site-header ${className}`} style={style}>
            <span className="ab-logo"><i />{portal.brand}</span>
            {portal.nav.map((n) => <span key={n}>{n}</span>)}
            <span className="ab-sign">{portal.signIn}</span>
        </div>
    );
}

function Cards({ style, className = '' }: { style?: CSSProperties; className?: string }) {
    return (
        <div className={`ab-cards ${className}`} style={style}>
            {portal.cards.map((c, i) => (
                <span key={c.title} className="ab-card" style={{ '--i': i } as CSSProperties}>
                    <em>{c.title}</em><b>{c.value}</b><span>{c.note}</span>
                </span>
            ))}
        </div>
    );
}

function Ghost({ kind }: { kind: string }) {
    if (kind === 'header') return <Header className="ab-ghost" style={box(-G.grab.header.x, -G.grab.header.y, G.header.w, G.header.h)} />;
    if (kind === 'cards') return <Cards className="ab-ghost" style={box(-G.grab.cards.x, -G.grab.cards.y, G.cards.w, G.cards.h)} />;
    return <span className="ab-ghost ab-swatch" style={box(-G.grab.swatch.x, -G.grab.swatch.y, G.swatch, G.swatch)} />;
}

function Board({ s }: { s: Scene }) {
    return (
        <>
            <div className="ab-browser" style={box(G.browser.x, G.browser.y, G.browser.w, G.browser.h)}>
                {/* Tab strip: window buttons, one tab that takes the site's name once its header is in */}
                <span className="ab-tabs" style={{ height: u(G.chrome.tabs) }}>
                    <span className="ab-lights"><i /><i /><i /></span>
                    <span className="ab-tab">
                        <b className={`ab-favicon${s.header ? ' is-set' : ''}`} />
                        <span>{s.header ? portal.brand : portal.newTab}</span>
                        <em>×</em>
                    </span>
                    <span className="ab-tab-new">+</span>
                </span>
                {/* Toolbar: back, forward, reload, the address, and the story's Publish button */}
                <span className="ab-browser-bar" style={{ top: u(G.chrome.tabs), height: u(G.chrome.bar) }}>
                    <span className="ab-browser-nav">
                        <BrowserIcon d="M10 4 6 8l4 4" />
                        <BrowserIcon d="m6 4 4 4-4 4" dim />
                        <BrowserIcon d="M12.5 8A4.5 4.5 0 1 1 11 4.6M12.5 3v2.5H10" />
                    </span>
                    <span className={`ab-address${s.published ? ' is-live' : ''}`}>
                        {s.published
                            ? <BrowserIcon d="M5 7V5.5a3 3 0 0 1 6 0V7M4 7h8v6H4z" />
                            : <BrowserIcon d="M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 7.5V11M8 5v.01" />}
                        <span>{s.published ? <><em>https://</em>{portal.url}</> : portal.draft}</span>
                    </span>
                    <span className={`ab-publish${s.brand ? ' is-brand' : ''}${s.published ? ' is-live' : ''}`}>{s.published ? '✓ Live' : portal.publish}</span>
                </span>
            </div>

            <Header className={s.header ? 'is-in' : 'is-out'} style={box(G.header.x, G.header.y, G.header.w, G.header.h)} />

            {s.hero !== 'none' && (
                <div
                    className={`ab-drawn is-${s.hero}`}
                    style={{ ...box(G.hero.x, G.hero.y, s.heroW, s.heroH), transitionDuration: s.hero === 'drawing' ? '1100ms' : undefined }}
                />
            )}
            {s.hero === 'placed' && (
                <div className="ab-hero" style={box(G.hero.x, G.hero.y, G.hero.w, G.hero.h)}>
                    <span className="ab-hero-title" style={box(G.title.x, G.title.y)}>
                        {portal.headline.slice(0, s.typed)}
                        {s.caret && <i className="ab-caret" />}
                    </span>
                    <span className={`ab-hero-sub${s.typed > 0 ? ' is-in' : ''}`} style={box(G.sub.x, G.sub.y - 4, G.sub.w)}>
                        <i style={{ '--w': '100%', '--i': 0 } as CSSProperties} />
                    </span>
                    <span className={`ab-publish${s.brand ? ' is-brand' : ''}`} style={box(G.cta.x, G.cta.y, G.cta.w, G.cta.h)}>{portal.cta}</span>
                    <span className="ab-hero-art" style={box(G.art.x, G.art.y, G.art.w, G.art.h)} />
                </div>
            )}

            <Cards className={s.cards ? 'is-in' : 'is-out'} style={box(G.cards.x, G.cards.y, G.cards.w, G.cards.h)} />

            {s.burst && <Burst {...publishCenter} />}
        </>
    );
}

export const PORTAL_STORY: Story<Scene> = {
    id: 'portal',
    label,
    brief,
    done,
    tasks,
    aria: `Three agents build a client portal for ${portal.brand}: a header with sign-in, a hero reading “${portal.headline}”, cards for ${portal.cards.map((c) => c.title.toLowerCase()).join(', ')}, then publish it to ${portal.url}.`,
    loopMs: LOOP_MS,
    start: START,
    final: FINAL,
    script: script(),
    dock: DOCK,
    Ghost,
    Board,
};
