/**
 * The GitHub Activities section: a profile + 4-KPI bento header, a quantile-calibrated
 * 53-week dark-cyan contribution heatmap with an interactive day inspector, paired below
 * with recent pull requests & commits across repositories and active open-source projects.
 */

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ArrowUpRight, BookMarked, Flame, GitCommitHorizontal, GitMerge, GitPullRequest, Star } from 'lucide-react';
import {
    FALLBACK_GITHUB_DATA,
    getGitHubActivity,
    type ActivityKind,
    type ContributionDay,
    type GitHubActivityData,
} from '../github';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const LANG_COLORS: Record<string, string> = {
    TypeScript: '#3178c6',
    JavaScript: '#f1e05a',
    PHP: '#777bb4',
    Vue: '#41b883',
    Python: '#3572a5',
    CSS: '#8b5cf6',
    HTML: '#e34c26',
    QML: '#41cd52',
    Shell: '#89e051',
    Go: '#00add8',
    Rust: '#dea584',
    'C#': '#178600',
};

const GitHubMark = () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
);

function parseUtcDate(isoDate: string): { y: number; m: number; d: number; dow: number } | null {
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
    const [y, m, d] = parts;
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    return { y, m, d, dow };
}

function formatDayLabel(isoDate: string): string {
    const parsed = parseUtcDate(isoDate);
    if (!parsed) return isoDate;
    return `${WEEKDAYS[parsed.dow]}, ${parsed.d} ${MONTHS[parsed.m - 1]} ${parsed.y}`;
}

function formatRelative(iso: string, refIso: string): string {
    if (!iso) return '';
    const t = Date.parse(iso);
    const ref = Date.parse(refIso);
    if (!Number.isFinite(t) || !Number.isFinite(ref)) return '';
    const diffSec = Math.max(0, Math.floor((ref - t) / 1000));
    if (diffSec < 60) return 'just now';
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    return months < 12 ? `${months}mo ago` : `${Math.floor(days / 365)}y ago`;
}

function buildCalendar(days: ContributionDay[]): {
    weeks: Array<Array<ContributionDay | null>>;
    months: Array<{ col: number; label: string }>;
} {
    if (days.length === 0) {
        const emptyWeeks = Array.from({ length: 53 }, () => Array.from({ length: 7 }, () => null));
        return { weeks: emptyWeeks, months: [] };
    }

    const first = parseUtcDate(days[0].date);
    const leadPad = first ? first.dow : 0;
    const cells: Array<ContributionDay | null> = [...Array.from({ length: leadPad }, () => null), ...days];
    while (cells.length % 7 !== 0) cells.push(null);

    const weeks: Array<Array<ContributionDay | null>> = [];
    for (let i = 0; i < cells.length; i += 7) {
        weeks.push(cells.slice(i, i + 7));
    }

    const rawMonths: Array<{ col: number; label: string }> = [];
    let lastMonth = -1;
    weeks.forEach((week, col) => {
        const firstReal = week.find((c): c is ContributionDay => c !== null);
        if (!firstReal) return;
        const parsed = parseUtcDate(firstReal.date);
        if (!parsed) return;
        if (parsed.m !== lastMonth) {
            rawMonths.push({ col, label: MONTHS[parsed.m - 1] });
            lastMonth = parsed.m;
        }
    });

    const months = rawMonths.filter((m, idx) => {
        if (idx === 0 && rawMonths[1] && rawMonths[1].col - m.col < 3) return false;
        if (m.col > weeks.length - 2) return false;
        return true;
    });

    return { weeks, months };
}

function ActivityIcon({ kind }: { kind: ActivityKind }) {
    if (kind === 'pr-merged') return <GitMerge aria-hidden="true" />;
    if (kind === 'pr-open') return <GitPullRequest aria-hidden="true" />;
    return <GitCommitHorizontal aria-hidden="true" />;
}

function activityBadge(kind: ActivityKind): string {
    if (kind === 'pr-merged') return 'Merged';
    if (kind === 'pr-open') return 'Open';
    return 'Commit';
}

export default function GitHubSection({ initialData }: { initialData?: GitHubActivityData | null }) {
    const [data, setData] = useState<GitHubActivityData>(initialData ?? FALLBACK_GITHUB_DATA);
    const [inspected, setInspected] = useState<ContributionDay | null>(null);

    useEffect(() => {
        if (initialData) {
            setData(initialData);
            return;
        }
        let cancelled = false;
        getGitHubActivity()
            .then((fresh) => {
                if (!cancelled && fresh) setData(fresh);
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [initialData]);

    const { weeks, months } = useMemo(() => buildCalendar(data.days), [data.days]);
    const latestDay = data.days.length > 0 ? data.days[data.days.length - 1] : null;
    const dailyAvg = data.days.length > 0 ? Math.round(data.totalLastYear / data.days.length) : Math.round(data.totalLastYear / 365);
    const activePct = data.days.length > 0 && data.activeDays > 0 ? Math.round((data.activeDays / data.days.length) * 100) : null;

    return (
        <section className="section gh-section" id="github" data-scroll="curve" aria-labelledby="github-title">
            <div className="section-head gh-head">
                <span className="section-badge">Open source</span>
                <h2 className="section-title" id="github-title">GitHub activities</h2>
                <p className="section-sub">Live contributions, pull requests and commits shipped across public repositories.</p>
            </div>

            <div className="gh-panel">
                <div className="gh-panel-top">
                    <a className="gh-profile" href={data.profileUrl}>
                        <img src={data.avatarUrl} alt="" width={42} height={42} loading="lazy" decoding="async" />
                        <span className="gh-profile-text">
                            <b>@{data.username} <ArrowUpRight aria-hidden="true" /></b>
                            <span>
                                <i className="gh-live-dot" aria-hidden="true" />
                                {data.activeDays > 0
                                    ? `Active ${data.activeDays} of the last ${data.days.length} days${activePct ? ` (${activePct}%)` : ''}`
                                    : 'Shipping daily across open-source and client builds'}
                            </span>
                        </span>
                    </a>

                    <a className="btn btn--secondary gh-follow-btn" href={data.profileUrl}>
                        <GitHubMark />
                        Follow @{data.username}
                        <ArrowUpRight aria-hidden="true" />
                    </a>
                </div>

                <dl className="gh-kpis">
                    <div className="gh-kpi">
                        <dt>Last 12 months</dt>
                        <dd>{data.totalLastYear.toLocaleString('en-US')}</dd>
                        <span>~{dailyAvg}/day average</span>
                    </div>
                    <div className="gh-kpi">
                        <dt>Last 30 days</dt>
                        <dd>{data.last30Days > 0 ? data.last30Days.toLocaleString('en-US') : '—'}</dd>
                        <span>{data.last30Days > 0 ? `~${Math.round(data.last30Days / 30)}/day recent pace` : 'Commits & pull requests'}</span>
                    </div>
                    <div className="gh-kpi gh-kpi--accent">
                        <dt>Current streak</dt>
                        <dd>
                            {data.streakDays > 0 ? `${data.streakDays}d` : '—'}
                            {data.streakDays > 0 && <Flame aria-hidden="true" />}
                        </dd>
                        <span>{data.activeDays > 0 ? `${data.activeDays} active days this year` : 'Consecutive shipping days'}</span>
                    </div>
                    <div className="gh-kpi">
                        <dt>Public repositories</dt>
                        <dd>{data.publicRepos}</dd>
                        <span>Tools, CLIs, APIs &amp; agent skills</span>
                    </div>
                </dl>

                <div className="gh-calendar-scroll">
                    <div className="gh-calendar" style={{ '--weeks': weeks.length } as CSSProperties}>
                        <div className="gh-months" aria-hidden="true">
                            {months.map((m) => (
                                <span key={`${m.label}-${m.col}`} style={{ gridColumnStart: m.col + 1 }}>
                                    {m.label}
                                </span>
                            ))}
                        </div>

                        <div className="gh-grid-wrap">
                            <div className="gh-weekdays" aria-hidden="true">
                                <span>Mon</span>
                                <span>Wed</span>
                                <span>Fri</span>
                            </div>

                            <div
                                className="gh-weeks"
                                role="img"
                                aria-label={`${data.totalLastYear.toLocaleString('en-US')} GitHub contributions in the last year`}
                                onPointerLeave={() => setInspected(null)}
                            >
                                {weeks.map((week, wIdx) => (
                                    <div className="gh-week" key={wIdx}>
                                        {week.map((day, dIdx) =>
                                            day ? (
                                                <span
                                                    key={day.date}
                                                    className={`gh-cell gh-cell--${day.level}`}
                                                    tabIndex={0}
                                                    title={`${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${formatDayLabel(day.date)}`}
                                                    onPointerEnter={() => setInspected(day)}
                                                    onFocus={() => setInspected(day)}
                                                    onBlur={() => setInspected(null)}
                                                />
                                            ) : (
                                                <span key={`pad-${wIdx}-${dIdx}`} className="gh-cell gh-cell--pad" aria-hidden="true" />
                                            ),
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="gh-panel-foot">
                    <p className="gh-readout" aria-live="polite">
                        {inspected ? (
                            <>
                                <b>{inspected.count.toLocaleString('en-US')}</b>{' '}
                                {inspected.count === 1 ? 'contribution' : 'contributions'} on {formatDayLabel(inspected.date)}
                            </>
                        ) : latestDay ? (
                            <>
                                <b>{latestDay.count.toLocaleString('en-US')}</b>{' '}
                                {latestDay.count === 1 ? 'contribution' : 'contributions'} on {formatDayLabel(latestDay.date)} · hover any day to inspect
                            </>
                        ) : (
                            '53-week public contribution calendar'
                        )}
                    </p>

                    <div className="gh-legend" aria-hidden="true">
                        <span>Less</span>
                        <i className="gh-cell gh-cell--0" />
                        <i className="gh-cell gh-cell--1" />
                        <i className="gh-cell gh-cell--2" />
                        <i className="gh-cell gh-cell--3" />
                        <i className="gh-cell gh-cell--4" />
                        <span>More</span>
                    </div>
                </div>
            </div>

            <div className="gh-columns">
                <div className="gh-card gh-feed">
                    <div className="gh-card-head">
                        <h3>Recent commits &amp; pull requests</h3>
                        <a className="link" href={data.profileUrl}>All activity ↗</a>
                    </div>

                    {data.activities.length > 0 ? (
                        <ul className="gh-activity-list">
                            {data.activities.map((item) => {
                                const timeAgo = formatRelative(item.at, data.updatedAt);
                                return (
                                    <li key={item.id}>
                                        <a className="gh-activity-row" href={item.url}>
                                            <span className={`gh-kind gh-kind--${item.kind}`} title={activityBadge(item.kind)}>
                                                <ActivityIcon kind={item.kind} />
                                            </span>
                                            <span className="gh-activity-body">
                                                <span className="gh-activity-title">{item.title}</span>
                                                <span className="gh-activity-meta">
                                                    <span className={`gh-state gh-state--${item.kind}`}>{activityBadge(item.kind)}</span>
                                                    <span className="gh-repo-name">{item.repo.replace(/^pphatdev\//i, '')}</span>
                                                    <code className="gh-ref">{item.ref}</code>
                                                    {timeAgo && <time dateTime={item.at}>{timeAgo}</time>}
                                                </span>
                                            </span>
                                            <ArrowUpRight className="gh-row-arrow" aria-hidden="true" />
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className="gh-empty">
                            Browse recent commits and pull requests on <a className="link" href={data.profileUrl}>github.com/{data.username} ↗</a>.
                        </p>
                    )}
                </div>

                <div className="gh-card gh-repos">
                    <div className="gh-card-head">
                        <h3>Active repositories</h3>
                        <a className="link" href={`${data.profileUrl}?tab=repositories`}>All {data.publicRepos} repos ↗</a>
                    </div>

                    <ul className="gh-repo-list">
                        {data.repos.map((repo) => {
                            const pushedAgo = formatRelative(repo.pushedAt, data.updatedAt);
                            const langColor = repo.language ? (LANG_COLORS[repo.language] ?? '#55cfff') : null;
                            return (
                                <li key={repo.url}>
                                    <a className="gh-repo-row" href={repo.url}>
                                        <span className="gh-repo-top">
                                            <span className="gh-repo-title">
                                                <BookMarked aria-hidden="true" />
                                                <b>{repo.name}</b>
                                            </span>
                                            <span className="gh-repo-right">
                                                {repo.stars > 0 && (
                                                    <span className="gh-stars">
                                                        <Star aria-hidden="true" />
                                                        {repo.stars}
                                                    </span>
                                                )}
                                                <ArrowUpRight className="gh-row-arrow" aria-hidden="true" />
                                            </span>
                                        </span>
                                        {repo.description && <span className="gh-repo-desc">{repo.description}</span>}
                                        <span className="gh-repo-meta">
                                            {repo.language && (
                                                <span className="gh-lang">
                                                    <i style={{ background: langColor ?? undefined }} aria-hidden="true" />
                                                    {repo.language}
                                                </span>
                                            )}
                                            {pushedAgo && <time dateTime={repo.pushedAt}>Updated {pushedAgo}</time>}
                                        </span>
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </section>
    );
}
