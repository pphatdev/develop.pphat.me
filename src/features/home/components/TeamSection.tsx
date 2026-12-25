/**
 * The Team section: a centred head (badge, title, subtitle), then the team as photo cards
 * pinned along a sagging string. The cards sit in equal columns, so card i's pin is at
 * t = (i + 0.5) / n along the curve. Each card hangs from its pin at the string's height there
 * and sways gently; a glass label at its foot holds the name, role and an arrow to the person's
 * site. The last card is an open spot that invites people to write in. On phones the line
 * scrolls sideways and snaps card by card.
 */

import type { CSSProperties } from 'react';
import { EMAIL, TEAM, type TeamMember } from '../content';

/** How far the string sags in its middle, in px. */
const SAG = 28;

/** A sharper copy of a GitHub avatar for the larger cards; other photos are used as they are. */
const largePhoto = (src: string) => (src.includes('github.com/') ? src.replace(/size=\d+/, 'size=460') : src);

function HangingCard({ m, i, n }: { m: TeamMember; i: number; n: number }) {
    // The pin sits on the string, a quadratic curve across the row: y = 4 * SAG * t * (1 - t)
    const t = (i + 0.5) / n;
    const drop = 4 * SAG * t * (1 - t);
    const body = <>
        {m.photo
            ? <img className="team-hang-photo" src={largePhoto(m.photo)} alt="" width={220} height={290} loading="lazy" decoding="async" />
            : <span className="team-hang-photo team-hang-initial" aria-hidden="true">{m.name.charAt(0).toUpperCase()}</span>}
        <span className="team-hang-label">
            <span className="team-hang-text">
                <span className="team-hang-name">{m.name}</span>
                <span className="team-hang-role">{m.role}</span>
            </span>
            {m.url && (
                <span className="team-hang-arrow" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="14" height="14"><path d="M5 11 11 5M6 5h5v5" /></svg>
                </span>
            )}
        </span>
    </>;
    return (
        <li className="team-hang" style={{ '--drop': `${drop}px`, '--i': i } as CSSProperties}>
            <span className="team-pin" aria-hidden="true" />
            <div className="team-hang-swing">
                {m.url ? <a className="team-hang-card" href={m.url} rel={m.url === 'https://pphat.me' ? 'me' : undefined}>{body}</a> : <div className="team-hang-card">{body}</div>}
            </div>
        </li>
    );
}

/** The last card on the string: an open spot, inviting people to write in. */
function JoinCard({ i, n }: { i: number; n: number }) {
    const t = (i + 0.5) / n;
    const drop = 4 * SAG * t * (1 - t);
    const href = `mailto:${EMAIL}?subject=${encodeURIComponent('Joining the team')}`;
    return (
        <li className="team-hang" style={{ '--drop': `${drop}px`, '--i': i } as CSSProperties}>
            <span className="team-pin" aria-hidden="true" />
            <div className="team-hang-swing">
                <a className="team-hang-card team-join" href={href}>
                    <span className="team-join-plus" aria-hidden="true">
                        <svg viewBox="0 0 16 16" width="20" height="20"><path d="M8 3v10M3 8h10" /></svg>
                    </span>
                    <span className="team-join-copy">Good at what you do? Front end, back end, design or QA: tell us about your work.</span>
                    <span className="team-hang-label">
                        <span className="team-hang-text">
                            <span className="team-hang-name">Join the team</span>
                            <span className="team-hang-role">Send a short note</span>
                        </span>
                        <span className="team-hang-arrow" aria-hidden="true">
                            <svg viewBox="0 0 16 16" width="14" height="14"><path d="M5 11 11 5M6 5h5v5" /></svg>
                        </span>
                    </span>
                </a>
            </div>
        </li>
    );
}

export default function TeamSection() {
    return (
        <section className="section team" id="team" data-scroll="hook" aria-labelledby="team-title">
            <div className="section-head team-head">
                <span className="section-badge">Team</span>
                <h2 className="section-title" id="team-title">The people behind every build</h2>
                <p className="section-sub">Four people covering design, front end, back end, DevOps and QA, with room for one more.</p>
            </div>
            <div className="team-line">
                <div className="team-row" style={{ '--n': TEAM.length + 1 } as CSSProperties}>
                    <svg className="team-string" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                        <defs>
                            <linearGradient id="team-string-fade" x1="0" x2="1" y1="0" y2="0">
                                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                                <stop offset="0.08" stopColor="#fff" stopOpacity="0.22" />
                                <stop offset="0.92" stopColor="#fff" stopOpacity="0.22" />
                                <stop offset="1" stopColor="#fff" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                        {/* The box is 40px tall, so y is in px: 8 at both ends, 8 + SAG in the middle */}
                        <path d={`M0 8 Q50 ${8 + SAG * 2} 100 8`} fill="none" stroke="url(#team-string-fade)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
                    </svg>
                    <ul className="team-hangs">
                        {TEAM.map((m, i) => <HangingCard key={m.name} m={m} i={i} n={TEAM.length + 1} />)}
                        <JoinCard i={TEAM.length} n={TEAM.length + 1} />
                    </ul>
                </div>
            </div>
        </section>
    );
}
