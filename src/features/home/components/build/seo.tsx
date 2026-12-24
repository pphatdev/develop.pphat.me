/**
 * Story 2 (SEO services): the agents audit a site, fix what the audit finds, and it climbs.
 *
 * Left: the SEO score (a ring) above the Core Web Vitals. Right: the search preview (how the
 * page shows in results) above the audit's issues. Planner drops the audit in and compresses
 * the images, Designer writes the search snippet and re-runs the audit, Builder adds the
 * sitemap and schema and asks search to re-crawl: the score rises from 54 to 96 and the
 * preview gets its ranking.
 *
 * Cursors go back to rest while text types or the score counts, so they never sit on it.
 */

import type { CSSProperties } from 'react';
import { AGENT_SEO } from '../../content';
import { baseScene, box, Burst, scriptKit, type BaseScene, type Chip, type Story } from './engine';

const { tasks, blocks, seo, brief, done, label } = AGENT_SEO;

interface Scene extends BaseScene {
    audited: boolean;
    score: number;
    title: number;
    desc: number;
    caret: 'none' | 'title' | 'desc';
    /** Issues fixed so far, from the top. */
    fixed: number;
    fast: boolean;
    crawled: boolean;
}

/** Board units (1000 × 625). The frame's inside runs x 60–940, y 56–480. */
const G = {
    score: { x: 60, y: 56, w: 260, h: 200 },
    ring: { cx: 130, cy: 128, r: 50 },
    vitals: { x: 60, y: 272, w: 260, h: 208 },
    vitalRows: { x: 16, y: 60, h: 38, gap: 8 },
    preview: { x: 336, y: 56, w: 604, h: 162 },
    /** Inside the preview, from its top-left. */
    path: { x: 24, y: 52 },
    title: { x: 24, y: 74 },
    desc: { x: 24, y: 106, w: 556 },
    checks: { x: 336, y: 234, w: 604, h: 246 },
    issues: { x: 20, y: 54, h: 30, gap: 7 },
    recrawl: { x: 414, y: 202, w: 170, h: 32 },
    grab: { audit: { x: 40, y: 30 }, sitemap: { x: 30, y: 16 } },
} as const;

const DOCK: Chip<Scene>[] = [
    { key: 'audit', label: blocks.audit, x: 150, w: 96, used: (s) => s.audited },
    { key: 'sitemap', label: blocks.sitemap, x: 258, w: 112, used: (s) => s.fixed >= 2 },
];

const issueTop = (i: number) => G.issues.y + i * (G.issues.h + G.issues.gap);
const recrawlCenter = { x: G.checks.x + G.recrawl.x + G.recrawl.w / 2, y: G.checks.y + G.recrawl.y + G.recrawl.h / 2 };
const ringCenter = { x: G.score.x + G.ring.cx, y: G.score.y + G.ring.cy };
const lcpRow = { x: G.vitals.x + G.vitals.w / 2, y: G.vitals.y + G.vitalRows.y + G.vitalRows.h / 2 };

const LOOP_MS = 17500;

const START: Scene = {
    ...baseScene(),
    audited: false,
    score: 0,
    title: 0,
    desc: 0,
    caret: 'none',
    fixed: 0,
    fast: false,
    crawled: false,
};

const FINAL: Scene = {
    ...START,
    task: tasks.length,
    audited: true,
    score: seo.score.after,
    title: seo.preview.title.length,
    desc: seo.preview.description.length,
    fixed: seo.issues.length,
    fast: true,
    crawled: true,
};

function script() {
    const { ev, add, cur, set, park, rest, task, drag, type, finish } = scriptKit<Scene>(tasks, DOCK);
    const p = seo.preview;

    // 1. Planner drops the audit in: the score, the vitals and the issues come back.
    add(0, task(0));
    drag('planner', 'audit', 0, { x: G.checks.x + G.grab.audit.x, y: G.checks.y + G.grab.audit.y }, { audited: true, score: seo.score.before });

    // 2. Designer clicks into the search preview, goes back to rest, and the snippet types.
    add(2200, task(1), park('planner'), cur('designer', { x: G.preview.x + G.title.x, y: G.preview.y + G.title.y + 12, dur: 800 }));
    add(3050, cur('designer', { pressed: true }), set({ caret: 'title' }));
    add(3200, cur('designer', { pressed: false }));
    add(3300, rest('designer'));
    type(3200, p.title.length, 'title', 30);
    add(4450, set({ caret: 'desc' }));
    const typed = type(4450, p.description.length, 'desc', 14);
    add(typed + 80, set({ caret: 'none', fixed: 1 }));

    // 3. Builder drags the sitemap onto the audit; the sitemap and schema issues clear.
    add(6300, task(2), park('designer'));
    drag('builder', 'sitemap', 6300, { x: G.checks.x + 60, y: G.checks.y + issueTop(1) + 16 }, { fixed: 2 });
    add(8600, set({ fixed: 3 }));

    // 4. Planner compresses the images: the vitals go green, the last issue clears.
    add(8800, task(3), park('builder'), cur('planner', { ...lcpRow, dur: 800 }));
    add(9650, cur('planner', { pressed: true }), set({ fast: true }));
    add(9800, cur('planner', { pressed: false }));
    add(10000, set({ fixed: 4 }), rest('planner'));

    // 5. Designer re-runs the audit and goes back to rest: the score counts up.
    add(10300, task(4), park('planner'), cur('designer', { ...ringCenter, dur: 800 }));
    add(11150, cur('designer', { pressed: true }));
    add(11300, cur('designer', { pressed: false }), rest('designer'));
    const steps = 7;
    for (let k = 1; k <= steps; k++) {
        const v = Math.round(seo.score.before + ((seo.score.after - seo.score.before) * k) / steps);
        add(11300 + k * 120, set({ score: v }));
    }

    // 6. Builder asks search to re-crawl: sparkles, the preview gets its ranking.
    add(12400, task(5), park('designer'), cur('builder', { ...recrawlCenter, dur: 900 }));
    add(13300, cur('builder', { pressed: true }), set({ crawled: true, burst: true }));
    add(13450, cur('builder', { pressed: false }));
    add(14400, set({ burst: false }));

    finish(14550, LOOP_MS);
    return ev;
}

function Checks({ s, style, className = '' }: { s?: Scene; style?: CSSProperties; className?: string }) {
    const fixed = s?.fixed ?? 0;
    const left = seo.issues.length - fixed;
    const all = left === 0;
    return (
        <div className={`ab-panel ${className}`} style={style}>
            <span className="ab-panel-head">
                <b>Audit</b>
                <span className={`ab-status ${all ? 'is-published' : 'is-poor'}`}>{all ? 'All fixed' : `${left} ${left === 1 ? 'issue' : 'issues'}`}</span>
            </span>
            {seo.issues.map((t, i) => (
                <span key={t} className={`ab-issue${i < fixed ? ' is-fixed' : ''}`} style={box(G.issues.x, issueTop(i), G.checks.w - 2 * G.issues.x, G.issues.h)}>
                    <i>{i < fixed ? '✓' : '!'}</i><span>{t}</span>
                </span>
            ))}
            <span className="ab-crawl-note" style={box(G.issues.x, G.recrawl.y)}>{s?.crawled ? 'Re-crawled just now' : 'Last crawled 12 days ago'}</span>
            <span
                className={`ab-publish${all ? ' is-brand' : ''}${s?.crawled ? ' is-live' : ''}`}
                style={box(G.recrawl.x, G.recrawl.y, G.recrawl.w, G.recrawl.h)}
            >
                {s?.crawled ? '✓ Requested' : seo.recrawl}
            </span>
        </div>
    );
}

function Ghost({ kind }: { kind: string }) {
    if (kind === 'audit') return <Checks className="ab-ghost" style={box(-G.grab.audit.x, -G.grab.audit.y, G.checks.w, G.checks.h)} />;
    return (
        <span className="ab-ghost ab-issue is-fixed" style={box(-G.grab.sitemap.x, -G.grab.sitemap.y, 220, G.issues.h)}>
            <i>✓</i><span>sitemap.xml</span>
        </span>
    );
}

function Board({ s }: { s: Scene }) {
    const p = seo.preview;
    const good = s.score >= 90;
    return (
        <>
            <div className="ab-panel" style={box(G.score.x, G.score.y, G.score.w, G.score.h)}>
                <span className="ab-panel-head"><b>{seo.score.label}</b></span>
                <svg className="ab-ring" viewBox={`0 0 ${G.score.w} ${G.score.h}`} aria-hidden="true">
                    <circle className="is-track" cx={G.ring.cx} cy={G.ring.cy} r={G.ring.r} />
                    <circle
                        className={`is-value${good ? ' is-good' : ''}`}
                        cx={G.ring.cx}
                        cy={G.ring.cy}
                        r={G.ring.r}
                        pathLength={100}
                        style={{ strokeDashoffset: 100 - s.score }}
                    />
                </svg>
                <span className="ab-score-num" style={box(G.ring.cx, G.ring.cy)}>
                    {s.audited ? s.score : '–'}
                    <em>/ 100</em>
                </span>
            </div>

            <div className="ab-panel" style={box(G.vitals.x, G.vitals.y, G.vitals.w, G.vitals.h)}>
                <span className="ab-panel-head"><b>Core Web Vitals</b></span>
                {seo.vitals.map((v, i) => (
                    <span key={v.name} className="ab-vital" style={box(G.vitalRows.x, G.vitalRows.y + i * (G.vitalRows.h + G.vitalRows.gap), G.vitals.w - 2 * G.vitalRows.x, G.vitalRows.h)}>
                        <b>{v.name}</b>
                        {s.audited ? (s.fast ? v.after : v.before) : '–'}
                        {s.audited && <span className={`ab-status ${s.fast ? 'is-published' : 'is-poor'}`}>{s.fast ? 'Good' : 'Poor'}</span>}
                    </span>
                ))}
            </div>

            <div className="ab-panel" style={box(G.preview.x, G.preview.y, G.preview.w, G.preview.h)}>
                <span className="ab-panel-head">
                    <b>{p.label}</b>
                    {s.crawled ? <span className="ab-status is-published">{seo.toast}</span> : <span>{seo.site}</span>}
                </span>
                <span className="ab-serp-path" style={box(G.path.x, G.path.y)}>{p.path}</span>
                <span className={`ab-serp-title${s.title === 0 && s.caret !== 'title' ? ' is-empty' : ''}`} style={box(G.title.x, G.title.y)}>
                    {s.title === 0 && s.caret !== 'title' ? p.empty : p.title.slice(0, s.title)}
                    {s.caret === 'title' && <i className="ab-caret" />}
                </span>
                <span className="ab-serp-desc" style={box(G.desc.x, G.desc.y, G.desc.w)}>
                    {p.description.slice(0, s.desc)}
                    {s.caret === 'desc' && <i className="ab-caret" />}
                </span>
            </div>

            <Checks s={s} className={s.audited ? 'is-in' : 'is-out'} style={box(G.checks.x, G.checks.y, G.checks.w, G.checks.h)} />

            {s.burst && <Burst {...recrawlCenter} />}
        </>
    );
}

export const SEO_STORY: Story<Scene> = {
    id: 'seo',
    label,
    brief,
    done,
    tasks,
    aria: `Three agents improve a site's SEO: an audit finds ${seo.issues.length} issues, they write the search snippet, add a sitemap and structured data, compress the images, and the score rises from ${seo.score.before} to ${seo.score.after}, ranking #2.`,
    loopMs: LOOP_MS,
    start: START,
    final: FINAL,
    script: script(),
    dock: DOCK,
    Ghost,
    Board,
};
