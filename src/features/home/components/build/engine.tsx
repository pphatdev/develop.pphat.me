/**
 * The shared engine behind the hero stories (see ../AgentBuild.tsx). Each story is a timed
 * script of steps that set targets on a scene; the motion itself comes from CSS transitions
 * and keyframes in site.css.
 *
 * Geometry is in board units: the board is 1000 × 625 and one unit is 0.1cqw, so every
 * story scales with the card. Every story shares the frame, the dock of blocks along the
 * bottom and the three agent cursors parked at its right.
 */

import type { CSSProperties, ReactNode } from 'react';
import { BUILD_AGENTS, type BuildAgentId, type BuildTask } from '../../content';

/** Board units → CSS length. */
export const u = (n: number) => `${n / 10}cqw`;

export const box = (x: number, y: number, w?: number, h?: number): CSSProperties => ({
    left: u(x),
    top: u(y),
    ...(w === undefined ? {} : { width: u(w) }),
    ...(h === undefined ? {} : { height: u(h) }),
});

export const FRAME = { x: 40, y: 36, w: 920, h: 464 } as const;
export const DOCK = { y: 528, h: 60 } as const;
const PARK: Record<BuildAgentId, { x: number; y: number }> = {
    planner: { x: 700, y: 566 },
    designer: { x: 810, y: 566 },
    builder: { x: 920, y: 566 },
};

/** Milliseconds per typed character. */
export const TYPE_MS = 55;
/** The board fades out this long before a story's loop ends. */
export const CLEAR_MS = 500;

export interface Cursor {
    x: number;
    y: number;
    /** Duration of the move to (x, y), in ms. */
    dur: number;
    pressed: boolean;
    /** The dock block the cursor is dragging, by its key. */
    carry: string | null;
    say: string | null;
    /** Keep the tag below-right for this move, whatever the target: for long moves that
     *  start near the top-left, where a flipped tag would leave the board. */
    pinTag?: boolean;
}

export interface BaseScene {
    cursors: Record<BuildAgentId, Cursor>;
    /** Index of the current task; -1 before the first, `tasks.length` when done. */
    task: number;
    /** The sparkle burst on the final click: only while running, never in the static render. */
    burst: boolean;
    clearing: boolean;
}

export type Step<S> = (s: S) => S;

/** A block in the dock: `x` and `w` in board units. */
export interface Chip<S extends BaseScene = BaseScene> {
    key: string;
    label: string;
    x: number;
    w: number;
    swatch?: boolean;
    /** True once the block is on the board: the dock ticks it off. */
    used?: (s: S) => boolean;
}

export interface Story<S extends BaseScene = BaseScene> {
    id: string;
    /** The tab's name. */
    label: string;
    brief: string;
    done: string;
    tasks: readonly BuildTask[];
    /** Description of the whole story for the board's aria-label. */
    aria: string;
    loopMs: number;
    /** The opening frame (server render and the start of every run). */
    start: S;
    /** The finished frame (reduced motion). */
    final: S;
    script: [number, Step<S>][];
    dock: Chip<S>[];
    /** What rides along with a cursor dragging the block `kind`. */
    Ghost: (p: { kind: string }) => ReactNode;
    /** The story's blocks inside the board's layer. */
    Board: (p: { s: S }) => ReactNode;
}

function parked(): BaseScene['cursors'] {
    const c = (id: BuildAgentId): Cursor => ({ ...PARK[id], dur: 900, pressed: false, carry: null, say: null });
    return { planner: c('planner'), designer: c('designer'), builder: c('builder') };
}

export const baseScene = (): BaseScene => ({ cursors: parked(), task: -1, burst: false, clearing: false });

/** The tools a story's script is written with. Call `finish` last, then read `ev`. */
export function scriptKit<S extends BaseScene>(tasks: readonly BuildTask[], dock: Chip<S>[]) {
    const ev: [number, Step<S>][] = [];
    const cur = (id: BuildAgentId, patch: Partial<Cursor>): Step<S> => (s) => ({
        ...s,
        cursors: { ...s.cursors, [id]: { ...s.cursors[id], pinTag: false, ...patch } },
    });
    const set = (patch: Partial<S>): Step<S> => (s) => ({ ...s, ...patch });
    const all = (...steps: Step<S>[]): Step<S> => (s) => steps.reduce((acc, f) => f(acc), s);
    const park = (id: BuildAgentId) => cur(id, { ...PARK[id], dur: 900, say: null });
    /** Back to its spot by the dock, still saying what it does: for work that streams in on
     *  its own (typing, counting), so the cursor never sits on the text. */
    const rest = (id: BuildAgentId) => cur(id, { ...PARK[id], dur: 700 });
    /** Start task i: its agent says what it is taking, the others go quiet. */
    const task = (i: number): Step<S> => (s) => {
        const t = tasks[i];
        const cursors = { ...s.cursors };
        for (const a of BUILD_AGENTS) cursors[a.id] = { ...cursors[a.id], say: a.id === t?.agent ? t.say : null };
        return { ...s, task: i, cursors };
    };
    const add = (t: number, ...steps: Step<S>[]) => ev.push([t, all(...steps)]);
    const chipCenter = (key: string) => {
        const c = dock.find((d) => d.key === key)!;
        return { x: c.x + c.w / 2, y: DOCK.y + DOCK.h / 2 };
    };
    /** Move to a dock chip, pick the block up, carry it to `to`, drop it. Takes 2s. */
    const drag = (id: BuildAgentId, what: string, from: number, to: { x: number; y: number }, placed: Partial<S>) => {
        add(from, cur(id, { ...chipCenter(what), dur: 800 }));
        add(from + 850, cur(id, { pressed: true, carry: what }));
        add(from + 1050, cur(id, { ...to, dur: 900 }));
        add(from + 2000, cur(id, { pressed: false, carry: null }), set(placed));
    };
    /** Reveal `len` characters of the field `key`, one every `ms`; returns when it ends. */
    const type = (from: number, len: number, key: keyof S, ms = TYPE_MS) => {
        for (let i = 1; i <= len; i++) add(from + i * ms, set({ [key]: i } as Partial<S>));
        return from + len * ms;
    };
    /** Everyone rests at `t`; the board clears just before the loop ends. */
    const finish = (t: number, loopMs: number) => {
        add(t, set({ task: tasks.length } as Partial<S>), park('planner'), park('designer'), park('builder'));
        add(loopMs - CLEAR_MS, set({ clearing: true } as Partial<S>));
    };
    return { ev, add, cur, set, park, rest, task, drag, type, finish };
}

export function Burst({ x, y }: { x: number; y: number }) {
    return (
        <span className="ab-burst" style={box(x, y)} aria-hidden="true">
            <b />
            {Array.from({ length: 12 }, (_, i) => (
                <i key={i} style={{ '--a': `${i * 30 + (i % 2) * 12}deg`, '--d': `${(i % 3) * 50}ms`, '--r': `${8 + (i % 3) * 3}cqw` } as CSSProperties} />
            ))}
        </span>
    );
}

export function Toast({ x, y, children }: { x: number; y: number; children: ReactNode }) {
    return <span className="ab-toast" style={box(x, y)}><i>✓</i>{children}</span>;
}

export function AgentCursor({ id, c, ghost }: { id: BuildAgentId; c: Cursor; ghost?: ReactNode }) {
    const agent = BUILD_AGENTS.find((a) => a.id === id)!;
    // Keep the name and message on the board: left of the tip near the right edge,
    // above it near the bottom.
    const flip = !c.pinTag && c.x > 450;
    const up = !c.pinTag && c.y > 420;
    const idle = !c.say && !c.pressed && !c.carry;
    const style = {
        transform: `translate(${u(c.x)}, ${u(c.y)})`,
        transitionDuration: `${c.dur}ms`,
        '--agent': agent.color,
    } as CSSProperties;
    return (
        <div className={`ab-cursor${c.pressed ? ' is-pressed' : ''}${flip ? ' is-flip' : ''}${up ? ' is-up' : ''}${idle ? ' is-idle' : ''}`} style={style}>
            {c.carry && ghost}
            <svg className="ab-pointer" viewBox="0 0 16 18" width="16" height="18" aria-hidden="true">
                <path d="M1 1 L1 15.2 L4.9 11.6 L7.6 17 L10 15.9 L7.4 10.6 L12.8 10.4 Z" />
            </svg>
            <span className="ab-tag">
                <span className="ab-name">{agent.name}</span>
                {c.say && <span className="ab-say" key={c.say}>{c.say}</span>}
            </span>
        </div>
    );
}

