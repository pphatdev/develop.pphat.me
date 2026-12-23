/**
 * The hero's self-building canvas: three agent cursors (Planner, Designer, Builder) build
 * something on a board, one story per service, shown as slides: a client portal (Website
 * portal) and an SEO audit and fix (SEO services). Each agent says which task it has taken. The slides scroll sideways (swipe, trackpad) and snap to the centre; clicking a neighbour
 * scrolls to it. Each slide is one story with its one build; it replays, never moving on.
 * The stories live in ./build, on a shared engine (./build/engine.tsx).
 *
 * Effects follow the libraries-dev decision rules:
 * - A border beam around the card while the agents work (well over 3s); it fades out when
 *   a story is done. Our own, compositor-only (see Beam), in the look of border-beam's md.
 * - Thinking orbs (size 20) beside the status, in the state that matches the current task.
 *   Every task stays on screen for over 2s, the minimum for an orb.
 *
 * Scrolling zooms the card: it starts at the page column's width and, by the time it sits
 * fully in view, spans the viewport less two peeks, where the previous and next stories show
 * as slides to its left and right. Prev and next arrows sit on the card's edges (below it on
 * narrow screens).
 *
 * On the server and before hydration the board shows the first story's opening frame (empty,
 * cursors parked). Only the centred slide plays. The section is magnetic: a scroll that stops
 * close to the full-zoom position glides there. Under prefers-reduced-motion
 * each story shows finished with the cursors at rest.
 */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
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
 * Scroll-linked zoom, 0 → 1: 0 with the page at the top, 1 once the card has risen to where
 * it fits the viewport at full size (centred, or 24px from the top when taller).
 *
 * Built for the compositor: the slides are laid out once at their full width (`--w`: the
 * viewport less two peeks) and `.ab-zoom` is scaled down from that (to the page column's
 * width at 0), so scrolling changes one transform and never re-lays out the boards. A negative
 * margin gives back the height the scale takes away. Layout is read only on resize; a scroll
 * frame does arithmetic and writes only when the progress moved. Narrow screens (< 900px)
 * have no room to grow: the scale stays 1. `is-zoomed` (most of the way in) fades in the
 * neighbours, once, instead of on every frame. The card is never taller than the window.
 *
 * Once fully zoomed the card pins (sticky) and the page keeps scrolling under it for one
 * stretch (`PIN`) per further story: crossing the middle of a stretch slides to the next
 * story, scrolling back slides back, and after the last one the page carries on. With
 * `magnet`, a scroll that stops near the full-zoom position, heading toward it, glides there,
 * and one that stops inside the pin settles on its story's spot: the section is magnetic.
 * Returns `pinTo(i)`, which scrolls the page to story i's spot when the card is pinned, so
 * the arrows and swipes keep the page and the slide in step.
 */
function useZoom(ref: RefObject<HTMLElement | null>, magnet: boolean, onSlide: RefObject<(i: number) => void>) {
    const pinTo = useRef<(i: number) => void>(() => {});
    useEffect(() => {
        const el = ref.current;
        const zoom = el?.querySelector<HTMLElement>('.ab-zoom');
        const rise = el?.querySelector<HTMLElement>('.agent-build-rise');
        const track = el?.querySelector<HTMLElement>('.ab-carousel');
        if (!el || !zoom || !rise) return;
        const n = STORIES.length;
        let frame = 0;
        let s0 = 1;
        let top = 0;
        let h = 0;
        let vh = 0;
        let pin = 0;
        let last = -1;
        let slide = 0;
        const gap = () => Math.max(24, (vh - h) / 2);
        const endY = () => Math.max(0, top - gap());
        /** The story the page's scroll position points at, in the pin. */
        const slideAt = (y: number) => (pin ? Math.max(0, Math.min(n - 1, Math.round((y - endY()) / pin))) : 0);
        const update = () => {
            frame = 0;
            const y = window.scrollY;
            const at = slideAt(y);
            if (at !== slide) {
                slide = at;
                onSlide.current(at);
            }
            const end = top - gap();
            const p = end <= 0 ? 1 : Math.min(1, Math.max(0, y / end));
            if (Math.abs(p - last) < 0.001) return;
            last = p;
            const scale = s0 + (1 - s0) * p;
            zoom.style.transform = scale === 1 ? '' : `scale(${scale.toFixed(4)})`;
            el.style.marginBottom = scale === 1 ? '' : `${(-(1 - scale) * h).toFixed(1)}px`;
            el.classList.toggle('is-zoomed', p > 0.6);
        };
        // Magnet: when a scroll settles close to the full-zoom position while moving toward
        // it, glide the rest of the way. Never pulls against the direction of travel.
        let lastY = window.scrollY;
        let dir = 0;
        const heading = () => {
            const y = window.scrollY;
            if (y !== lastY) dir = Math.sign(y - lastY);
            lastY = y;
        };
        let from = window.scrollY;
        const settle = () => {
            const y = window.scrollY;
            const start = from;
            from = y;
            if (!magnet) return;
            const end = endY();
            const last = end + (n - 1) * pin;
            // Stopped inside the pin: page one story in the direction of travel, so a single
            // wheel tick slides to the next one. Coming in from above lands on the first
            // story, from below on the last.
            if (pin && y > end + 1 && y < last - 1) {
                const k = (y - end) / pin;
                const i = start < end - 1 ? 0 : start > last + 1 ? n - 1 : dir < 0 ? Math.floor(k) : Math.ceil(k);
                window.scrollTo({ top: end + i * pin, behavior: 'smooth' });
                return;
            }
            const d = end - y;
            if (Math.abs(d) < 2 || Math.abs(d) > vh * 0.4 || Math.sign(d) !== dir) return;
            window.scrollTo({ top: end, behavior: 'smooth' });
        };
        pinTo.current = (i) => {
            const y = window.scrollY;
            const end = endY();
            if (!pin || y < end - 2 || y > end + (n - 1) * pin + 2) return;
            slide = i;
            window.scrollTo({ top: end + i * pin, behavior: magnet ? 'smooth' : 'auto' });
        };
        let settleTimer = 0;
        const onSettle = () => { clearTimeout(settleTimer); settleTimer = window.setTimeout(settle, 140); };
        const endEvent = 'onscrollend' in window;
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
            const slot = Number(track?.dataset.index ?? 0);
            if (track) track.scrollLeft = slot * (w1 + GAP);
            h = zoom.offsetHeight; // layout height: transforms don't change it
            top = el.getBoundingClientRect().top + window.scrollY;
            // The pin: the card sticks where it is fully zoomed, for one stretch per story.
            pin = Math.round(vh * 0.7);
            rise.style.top = `${gap()}px`;
            // Real height, not padding: sticky stays inside its parent's content box.
            el.style.height = `${h + (n - 1) * pin}px`;
            slide = slideAt(window.scrollY);
            last = -1;
            update();
        };
        const onScroll = () => {
            heading();
            if (!endEvent) onSettle();
            if (!frame) frame = requestAnimationFrame(update);
        };
        const onResize = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(layout); };
        layout();
        // Fonts and the neighbours (added on hydration) change the height after the first read.
        const ro = new ResizeObserver(onResize);
        ro.observe(zoom);
        window.addEventListener('scroll', onScroll, { passive: true });
        if (endEvent) window.addEventListener('scrollend', settle);
        window.addEventListener('resize', onResize);
        return () => {
            cancelAnimationFrame(frame);
            clearTimeout(settleTimer);
            window.removeEventListener('scrollend', settle);
            ro.disconnect();
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onResize);
            pinTo.current = () => {};
        };
    }, [ref, magnet, onSlide]);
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
    return (
        <Beam live={live} active={running && !done}>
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

                <div className="ab-board" role="img" aria-label={story.aria}>
                    <div className="ab-frame" style={box(FRAME.x, FRAME.y, FRAME.w, FRAME.h)} />

                    <div className={`ab-layer${s.clearing ? ' is-clearing' : ''}`} key={live ? `run-${run}` : 'still'}>
                        <Board s={s} />
                    </div>

                    <div className="ab-dock" style={box(0, DOCK.y, 1000, DOCK.h)}>
                        <span className="ab-dock-label" style={{ left: u(60) }}>Blocks</span>
                        {story.dock.map((c) => (
                            <span key={c.key} className="ab-chip" style={{ left: u(c.x), width: u(c.w) }}>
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
        </Beam>
    );
}

/**
 * The beam around the centred card, built for the compositor. The border-beam library
 * animates a CSS custom property that feeds a conic gradient under masks and blur filters,
 * so every frame repainted the whole card (1–2 fps in a software renderer while a story
 * played). Here a masked ring holds a conic gradient that spins with `transform: rotate`
 * and fades with `opacity` (no glow): the GPU moves layers, nothing repaints. Neighbours get the same wrapper without the ring.
 */
function Beam({ live, active, children }: { live: boolean; active: boolean; children: ReactNode }) {
    return (
        <div className={`agent-build-beam${live && active ? ' is-active' : ''}`}>
            {live && (
                <span className="ab-beam" aria-hidden="true">
                    <span className="ab-beam-spin" />
                </span>
            )}
            {children}
        </div>
    );
}

export default function AgentBuild() {
    const mounted = useMounted();
    const reduced = usePrefersReducedMotion();
    const stage = useRef<HTMLDivElement>(null);
    const track = useRef<HTMLDivElement>(null);
    // Scrolling the page through the pinned card slides from story to story.
    const slideTo = useRef<(i: number) => void>(() => {});
    const pinTo = useZoom(stage, mounted && !reduced, slideTo);
    // Only the centred slide plays, and only while the card is on screen.
    const active = useOnScreen(stage);
    const running = mounted && !reduced && active;
    const { index, s, run, pick } = useStories(mounted, reduced, active);
    const pickRef = useRef(pick);
    pickRef.current = pick;

    // The carousel is a native horizontal scroller that snaps a slide to the centre: swipe,
    // trackpad, shift-wheel or the arrows. When a scroll settles, the slide nearest the
    // centre is the one that plays. One listener for the component's life.
    useEffect(() => {
        const el = track.current;
        if (!el || !mounted) return;
        const settle = () => {
            const slide = el.querySelector<HTMLElement>('.ab-slide');
            const step = (slide?.offsetWidth ?? 1) + GAP;
            const i = Math.max(0, Math.min(STORIES.length - 1, Math.round(el.scrollLeft / step)));
            pickRef.current(i);
            pinTo.current(i);
        };
        if ('onscrollend' in window) {
            el.addEventListener('scrollend', settle);
            return () => el.removeEventListener('scrollend', settle);
        }
        let timer = 0;
        const on = () => { clearTimeout(timer); timer = window.setTimeout(settle, 120); };
        el.addEventListener('scroll', on, { passive: true });
        return () => { clearTimeout(timer); el.removeEventListener('scroll', on); };
    }, [mounted]);

    /** Bring slide i to the centre and play it straight away. */
    const slide = (i: number) => {
        const el = track.current;
        const first = el?.querySelector<HTMLElement>('.ab-slide');
        if (!el || !first || i < 0 || i >= STORIES.length) return;
        pick(i);
        el.scrollTo({ left: i * (first.offsetWidth + GAP), behavior: reduced ? 'auto' : 'smooth' });
    };
    slideTo.current = slide;
    /** From the arrows and peeks: slide, and keep the page's place in the pin in step. */
    const go = (i: number) => {
        slide(i);
        pinTo.current(i);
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
                                            <button type="button" className="ab-slide-peek" onClick={() => go(i)} aria-label={`Show the ${st.label} build`} />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <div className="ab-nav">
                        <button type="button" className="ab-arrow is-prev" aria-label="Previous build" aria-controls="ab-carousel" disabled={index === 0} onClick={() => go(index - 1)}>
                            <Chevron />
                        </button>
                        <button type="button" className="ab-arrow is-next" aria-label="Next build" aria-controls="ab-carousel" disabled={index === STORIES.length - 1} onClick={() => go(index + 1)}>
                            <Chevron />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Chevron() {
    return (
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
            <path d="M8 4.5 13.5 10 8 15.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}
