/**
 * Server-side GitHub activity snapshot for @pphatdev: the 53-week contribution calendar
 * (calibrated to quantiles so outlier days don't flatten the year), KPI metrics, diverse
 * recent pull requests & commits across repositories, and active public repositories.
 *
 * Fetched on the server (never from the browser directly, since src/router.tsx sets
 * `connect-src 'self'`) and cached for 10 minutes in memory and in Cloudflare's edge cache.
 */

import { createServerFn } from '@tanstack/react-start';
import { GITHUB_URL, REGISTRY_URL, SKILLS_URL } from './content';

export const GITHUB_USER = 'pphatdev';

export interface ContributionDay {
    date: string;
    count: number;
    level: 0 | 1 | 2 | 3 | 4;
}

export type ActivityKind = 'pr-merged' | 'pr-open' | 'commit';

export interface GitHubActivityItem {
    id: string;
    kind: ActivityKind;
    title: string;
    repo: string;
    /** "#30" for a PR, or a 7-char commit SHA. */
    ref: string;
    url: string;
    at: string;
}

export interface GitHubRepoItem {
    name: string;
    fullName: string;
    description: string | null;
    language: string | null;
    stars: number;
    url: string;
    pushedAt: string;
}

export interface GitHubActivityData {
    username: string;
    avatarUrl: string;
    profileUrl: string;
    publicRepos: number;
    followers: number;
    totalLastYear: number;
    last30Days: number;
    streakDays: number;
    activeDays: number;
    days: ContributionDay[];
    activities: GitHubActivityItem[];
    repos: GitHubRepoItem[];
    /** Deterministic reference ISO timestamp for SSR-safe relative times. */
    updatedAt: string;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const EDGE_CACHE_KEY = 'https://pphat.dev/__cache/github-activity-v2';

/** Known descriptions for flagship repos whose GitHub description field is blank. */
const REPO_FALLBACK_DESC: Record<string, string> = {
    'pphat.me': 'Personal portfolio, articles and project case studies built as a technical blueprint sheet.',
    'develop.pphat.me': 'Client services, interactive agent build stories and live open-source telemetry.',
    'telegram-bot-ui': 'Web interface and workflow controls for managing Telegram bot automations.',
};

let memCache: { data: GitHubActivityData; expiresAt: number } | null = null;

/** Fallback snapshot used during isolated unit renders or if upstream is unreachable. */
export const FALLBACK_GITHUB_DATA: GitHubActivityData = {
    username: GITHUB_USER,
    avatarUrl: `https://github.com/${GITHUB_USER}.png?size=96`,
    profileUrl: GITHUB_URL,
    publicRepos: 105,
    followers: 39,
    totalLastYear: 9085,
    last30Days: 0,
    streakDays: 0,
    activeDays: 0,
    days: [],
    activities: [],
    repos: [
        {
            name: 'skills',
            fullName: `${GITHUB_USER}/skills`,
            description: 'Open-source SKILL.md agent skills for planning, reviews, debugging and design.',
            language: 'JavaScript',
            stars: 0,
            url: SKILLS_URL,
            pushedAt: '',
        },
        {
            name: 'registry',
            fullName: `${GITHUB_USER}/registry`,
            description: 'CLI and registry for installing icons, UI components and AI agent skills.',
            language: 'TypeScript',
            stars: 1,
            url: REGISTRY_URL,
            pushedAt: '',
        },
    ],
    updatedAt: '2026-12-24T00:00:00.000Z',
};

function ghHeaders(): Record<string, string> {
    const token = typeof process !== 'undefined' ? process.env?.GITHUB_TOKEN : undefined;
    return {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'pphat.dev-worker',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

async function fetchJson<T>(url: string, headers?: Record<string, string>): Promise<T | null> {
    try {
        const init: RequestInit & { cf?: { cacheTtl: number; cacheEverything: boolean } } = {
            headers,
            signal: AbortSignal.timeout(4500),
            cf: { cacheTtl: 600, cacheEverything: true },
        };
        const res = await fetch(url, init);
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

/**
 * Maps raw daily counts onto levels 0..4 using active-day quantiles (p30, p60, p85),
 * so a single 300+ commit spike day does not flatten the entire year into level 1.
 */
export function calibrateDays(rawDays: Array<{ date: string; count?: number; level?: number }>): {
    days: ContributionDay[];
    last30Days: number;
    streakDays: number;
    activeDays: number;
} {
    const counts = rawDays.map((d) => Math.max(0, Number(d.count) || 0));
    const nonZero = counts.filter((c) => c > 0).sort((a, b) => a - b);
    const activeDays = nonZero.length;

    const q = (p: number) =>
        nonZero.length > 0 ? nonZero[Math.min(nonZero.length - 1, Math.floor((nonZero.length - 1) * p))] : 0;
    const t1 = Math.max(1, q(0.30));
    const t2 = Math.max(t1 + 1, q(0.60));
    const t3 = Math.max(t2 + 1, q(0.85));

    const days: ContributionDay[] = rawDays.map((d, i) => {
        const count = counts[i];
        const level: 0 | 1 | 2 | 3 | 4 =
            count <= 0 ? 0 : count <= t1 ? 1 : count <= t2 ? 2 : count <= t3 ? 3 : 4;
        return { date: d.date, count, level };
    });

    const last30Days = days.slice(-30).reduce((sum, d) => sum + d.count, 0);
    let streakDays = 0;
    let idx = days.length - 1;
    if (idx >= 0 && days[idx].count === 0) idx -= 1;
    while (idx >= 0 && days[idx].count > 0) {
        streakDays += 1;
        idx -= 1;
    }
    return { days, last30Days, streakDays, activeDays };
}

interface RawSearchPrItem {
    id: number;
    number: number;
    title: string;
    html_url: string;
    state: string;
    created_at: string;
    updated_at: string;
    repository_url: string;
    pull_request?: { merged_at?: string | null };
}

interface RawSearchCommitItem {
    sha: string;
    html_url: string;
    commit: { message: string; committer?: { date?: string }; author?: { date?: string } };
    repository: { full_name: string };
}

interface RawPublicEvent {
    id: string;
    type: string;
    repo?: { name?: string };
    created_at?: string;
    payload?: {
        action?: string;
        number?: number;
        ref?: string;
        head?: string;
        pull_request?: { number?: number; head?: { ref?: string } };
    };
}

function buildActivities(
    prs: RawSearchPrItem[],
    commits: RawSearchCommitItem[],
    events: RawPublicEvent[],
): GitHubActivityItem[] {
    const candidates: GitHubActivityItem[] = [];
    const seenTitle = new Set<string>();

    for (const pr of prs) {
        if (!pr.pull_request) continue;
        const mergedAt = pr.pull_request.merged_at;
        if (!mergedAt && pr.state !== 'open') continue;
        const repo = pr.repository_url.split('/').slice(-2).join('/');
        if (repo.toLowerCase() === `${GITHUB_USER}/${GITHUB_USER}`) continue;
        const title = pr.title.trim();
        if (!repo || !title) continue;
        seenTitle.add(`${repo.toLowerCase()}::${title.toLowerCase()}`);
        candidates.push({
            id: `pr-${pr.id}`,
            kind: mergedAt ? 'pr-merged' : 'pr-open',
            title,
            repo,
            ref: `#${pr.number}`,
            url: pr.html_url,
            at: mergedAt || pr.created_at,
        });
    }

    for (const c of commits) {
        const repo = c.repository?.full_name;
        const firstLine = c.commit?.message?.split('\n')[0]?.trim() ?? '';
        if (!repo || !firstLine) continue;
        if (/^Merge (pull request|branch)\b/i.test(firstLine)) continue;
        if (repo.toLowerCase() === `${GITHUB_USER}/${GITHUB_USER}`) continue;
        const key = `${repo.toLowerCase()}::${firstLine.toLowerCase()}`;
        if (seenTitle.has(key)) continue;
        seenTitle.add(key);
        const at = c.commit.committer?.date || c.commit.author?.date || '';
        candidates.push({
            id: `commit-${c.sha.slice(0, 12)}`,
            kind: 'commit',
            title: firstLine,
            repo,
            ref: c.sha.slice(0, 7),
            url: c.html_url,
            at,
        });
    }

    if (candidates.length === 0 && events.length > 0) {
        for (const ev of events) {
            const repo = ev.repo?.name;
            if (!repo || !ev.created_at) continue;
            if (repo.toLowerCase() === `${GITHUB_USER}/${GITHUB_USER}`) continue;
            if (ev.type === 'PullRequestEvent' && ev.payload?.number) {
                const num = ev.payload.number;
                const branch = ev.payload.pull_request?.head?.ref;
                const action = ev.payload.action === 'merged' ? 'Merged' : ev.payload.action === 'opened' ? 'Opened' : null;
                if (!action) continue;
                candidates.push({
                    id: `ev-${ev.id}`,
                    kind: action === 'Merged' ? 'pr-merged' : 'pr-open',
                    title: branch ? `${action} pull request (${branch})` : `${action} pull request #${num}`,
                    repo,
                    ref: `#${num}`,
                    url: `https://github.com/${repo}/pull/${num}`,
                    at: ev.created_at,
                });
            } else if (ev.type === 'PushEvent' && ev.payload?.head) {
                const sha = ev.payload.head.slice(0, 7);
                const branch = (ev.payload.ref ?? '').replace('refs/heads/', '') || 'main';
                candidates.push({
                    id: `ev-${ev.id}`,
                    kind: 'commit',
                    title: `Pushed commits to ${branch}`,
                    repo,
                    ref: sha,
                    url: `https://github.com/${repo}/commit/${ev.payload.head}`,
                    at: ev.created_at,
                });
            }
        }
    }

    candidates.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

    // Cap each repo at 2 entries first so visitors see breadth across projects, not 5 rows of one repo.
    const TARGET = 5;
    const picked: GitHubActivityItem[] = [];
    const overflow: GitHubActivityItem[] = [];
    const perRepo = new Map<string, number>();
    for (const item of candidates) {
        const count = perRepo.get(item.repo) ?? 0;
        if (count < 2 && picked.length < TARGET) {
            picked.push(item);
            perRepo.set(item.repo, count + 1);
        } else {
            overflow.push(item);
        }
    }
    for (const item of overflow) {
        if (picked.length >= TARGET) break;
        picked.push(item);
    }
    picked.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
    return picked;
}

export async function loadGitHubActivity(): Promise<GitHubActivityData> {
    const now = Date.now();
    if (memCache && now < memCache.expiresAt) return memCache.data;

    const edgeCache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
    if (edgeCache) {
        try {
            const hit = await edgeCache.match(EDGE_CACHE_KEY);
            if (hit) {
                const parsed = (await hit.json()) as GitHubActivityData;
                memCache = { data: parsed, expiresAt: now + CACHE_TTL_MS };
                return parsed;
            }
        } catch {
            // Ignore edge cache read errors and fetch upstream.
        }
    }

    const headers = ghHeaders();
    const [contribRes, profileRes, reposRes, prsRes, commitsRes] = await Promise.all([
        fetchJson<{ total?: { lastYear?: number }; contributions?: ContributionDay[] }>(
            `https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`,
        ),
        fetchJson<{ public_repos?: number; followers?: number; avatar_url?: string; html_url?: string }>(
            `https://api.github.com/users/${GITHUB_USER}`,
            headers,
        ),
        fetchJson<
            Array<{
                name: string;
                full_name: string;
                description: string | null;
                language: string | null;
                stargazers_count: number;
                html_url: string;
                pushed_at: string;
                fork: boolean;
            }>
        >(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=24`, headers),
        fetchJson<{ items?: RawSearchPrItem[] }>(
            `https://api.github.com/search/issues?q=author:${GITHUB_USER}+is:public+is:pr&sort=created&order=desc&per_page=50`,
            headers,
        ),
        fetchJson<{ items?: RawSearchCommitItem[] }>(
            `https://api.github.com/search/commits?q=author:${GITHUB_USER}&sort=committer-date&order=desc&per_page=30`,
            headers,
        ),
    ]);

    let events: RawPublicEvent[] = [];
    if (!prsRes?.items?.length && !commitsRes?.items?.length) {
        events =
            (await fetchJson<RawPublicEvent[]>(
                `https://api.github.com/users/${GITHUB_USER}/events/public?per_page=30`,
                headers,
            )) ?? [];
    }

    const { days, last30Days, streakDays, activeDays } = calibrateDays(contribRes?.contributions ?? []);
    const activities = buildActivities(prsRes?.items ?? [], commitsRes?.items ?? [], events);

    const eligibleRepos = (reposRes ?? [])
        .filter((r) => !r.fork && r.name.toLowerCase() !== GITHUB_USER)
        .map((r) => ({
            name: r.name,
            fullName: r.full_name,
            description: r.description?.trim() || REPO_FALLBACK_DESC[r.name] || null,
            language: r.language,
            stars: r.stargazers_count ?? 0,
            url: r.html_url,
            pushedAt: r.pushed_at,
        }));

    // Prefer recently pushed repos that have a meaningful description or stars so cards never look blank.
    const richRepos = eligibleRepos.filter((r) => Boolean(r.description) || r.stars > 0);
    const bareRepos = eligibleRepos.filter((r) => !r.description && r.stars === 0);
    const repos: GitHubRepoItem[] = [...richRepos, ...bareRepos].slice(0, 4);

    if (days.length === 0 && activities.length === 0 && repos.length === 0) {
        return memCache?.data ?? FALLBACK_GITHUB_DATA;
    }

    const data: GitHubActivityData = {
        username: GITHUB_USER,
        avatarUrl: `https://github.com/${GITHUB_USER}.png?size=96`,
        profileUrl: profileRes?.html_url ?? GITHUB_URL,
        publicRepos: profileRes?.public_repos ?? FALLBACK_GITHUB_DATA.publicRepos,
        followers: profileRes?.followers ?? FALLBACK_GITHUB_DATA.followers,
        totalLastYear: contribRes?.total?.lastYear ?? days.reduce((s, d) => s + d.count, 0),
        last30Days,
        streakDays,
        activeDays,
        days,
        activities,
        repos: repos.length > 0 ? repos : FALLBACK_GITHUB_DATA.repos,
        updatedAt: new Date(now).toISOString(),
    };

    memCache = { data, expiresAt: now + CACHE_TTL_MS };
    if (edgeCache) {
        try {
            await edgeCache.put(
                EDGE_CACHE_KEY,
                new Response(JSON.stringify(data), {
                    headers: {
                        'Content-Type': 'application/json',
                        'Cache-Control': 'public, max-age=600',
                    },
                }),
            );
        } catch {
            // Ignore edge cache write errors.
        }
    }

    return data;
}

export const getGitHubActivity = createServerFn({ method: 'GET' }).handler(async (): Promise<GitHubActivityData> => {
    return loadGitHubActivity();
});
