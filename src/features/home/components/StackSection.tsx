/**
 * The Tech stack section: the copy on the left (badge, title, subtitle, a button to the work),
 * and on the right a wall of logo tiles in five rows that scroll sideways, every other row the
 * other way and each at its own speed, under a fixed tile with the brand mark. Each row is one
 * or two areas of STACK. The wall is decoration; screen readers get the stack as a list by area.
 */

import type { CSSProperties } from 'react';
import { STACK } from '../content';
import { STACK_ICONS } from '../stackIcons';

/** Which areas share a row; areas not named here join the last row. */
const ROW_AREAS = [['Front end'], ['Design', 'Testing', 'AI agents'], ['Back end'], ['Databases'], ['Hosting']];

const ROWS = ROW_AREAS.map((areas, i) => {
    const groups = STACK.filter((g) => areas.includes(g.area) || (i === ROW_AREAS.length - 1 && !ROW_AREAS.flat().includes(g.area)));
    return groups.flatMap((g) => g.tools);
});

/** At least this many tiles in one copy of a row, so a copy is wider than the wall. */
const MIN_TILES = 11;

/** A tool's logo from STACK_ICONS, or null when there is none. Decorative: the name is nearby. */
export function ToolLogo({ tool, size }: { tool: string; size: number }) {
    const icon = STACK_ICONS[tool];
    if (!icon) return null;
    return <svg viewBox="0 0 24 24" width={size} height={size} fill={icon.color ?? 'currentColor'} aria-hidden="true"><path d={icon.path} /></svg>;
}

function Tile({ tool }: { tool: string }) {
    return (
        <li className="stack-tile" title={tool}>
            {STACK_ICONS[tool] ? <ToolLogo tool={tool} size={24} /> : <span className="stack-tile-initial">{tool.charAt(0)}</span>}
        </li>
    );
}

function Row({ tools, index }: { tools: string[]; index: number }) {
    // One copy repeats the row's tools until it holds MIN_TILES; the track is two copies, and it
    // slides by one copy (-50%) per loop, so the seam never shows
    const copy: string[] = [];
    while (copy.length < MIN_TILES) copy.push(...tools);
    return (
        <div className="stack-row">
            <ul
                className={index % 2 === 1 ? 'stack-track stack-track--reverse' : 'stack-track'}
                style={{ '--tiles': copy.length, '--speed': `${32 + (index % 3) * 6}s` } as CSSProperties}
            >
                {[...copy, ...copy].map((t, i) => <Tile key={`${t}-${i}`} tool={t} />)}
            </ul>
        </div>
    );
}

export default function StackSection() {
    return (
        <section className="section" id="stack" data-scroll="curve" aria-labelledby="stack-title">
            <div className="stack-layout">
                <div className="stack-copy">
                    <span className="section-badge">Tech stack</span>
                    <h2 className="stack-title" id="stack-title">Tools I trust. From first commit to deploy.</h2>
                    <p className="stack-sub">React and Next.js up front, Node.js and Laravel behind, deployed on Cloudflare, Vercel or Netlify.</p>
                    <a className="btn btn--secondary stack-cta" href="#work">See my work</a>
                    <ul className="sr-only">
                        {STACK.map((g) => <li key={g.area}>{g.area}: {g.tools.join(', ')}</li>)}
                    </ul>
                </div>
                <div className="stack-wall" aria-hidden="true">
                    {ROWS.map((tools, i) => <Row key={i} tools={tools} index={i} />)}
                    <span className="stack-hub"><span className="brand-mark" /></span>
                </div>
            </div>
        </section>
    );
}
