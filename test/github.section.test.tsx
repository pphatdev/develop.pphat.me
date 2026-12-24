import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import GitHubSection from '../src/features/home/components/GitHubSection'
import { FALLBACK_GITHUB_DATA, calibrateDays, type GitHubActivityData } from '../src/features/home/github'

const SAMPLE_DATA: GitHubActivityData = {
  ...FALLBACK_GITHUB_DATA,
  totalLastYear: 9085,
  last30Days: 2369,
  streakDays: 38,
  activeDays: 341,
  publicRepos: 105,
  days: [
    { date: '2026-12-20', count: 4, level: 1 },
    { date: '2026-12-21', count: 12, level: 2 },
    { date: '2026-12-22', count: 0, level: 0 },
    { date: '2026-12-23', count: 29, level: 3 },
    { date: '2026-12-24', count: 66, level: 4 },
  ],
  activities: [
    {
      id: 'pr-30',
      kind: 'pr-merged',
      title: 'feat(site): floating glass header menu and taller Team & FAQ sections',
      repo: 'pphatdev/develop.pphat.me',
      ref: '#30',
      url: 'https://github.com/pphatdev/develop.pphat.me/pull/30',
      at: '2026-12-24T13:58:13Z',
    },
    {
      id: 'pr-235',
      kind: 'pr-merged',
      title: 'feat(deploy): point preview builds at blog-api.pphatdev.workers.dev',
      repo: 'pphatdev/pphat.me',
      ref: '#235',
      url: 'https://github.com/pphatdev/pphat.me/pull/235',
      at: '2026-12-22T06:00:24Z',
    },
  ],
  repos: [
    {
      name: 'pphat.me',
      fullName: 'pphatdev/pphat.me',
      description: 'Personal portfolio, articles and project case studies built as a technical blueprint sheet.',
      language: 'TypeScript',
      stars: 13,
      url: 'https://github.com/pphatdev/pphat.me',
      pushedAt: '2026-12-22T06:00:24Z',
    },
  ],
  updatedAt: '2026-12-24T14:30:00Z',
}

describe('GitHubSection', () => {
  it('renders the 4-KPI bento, contribution heatmap, multi-repo activity feed and active repositories', () => {
    const html = renderToString(<GitHubSection initialData={SAMPLE_DATA} />)
    expect(html).toContain('id="github" data-scroll="curve"')
    expect(html).toContain('id="github-title">GitHub activities</h2>')
    expect(html).toContain('<dd>9,085</dd>')
    expect(html).toContain('<dd>2,369</dd>')
    expect(html).toContain('38d')
    expect(html).toContain('<dd>105</dd>')
    expect(html).toContain('gh-cell--4')
    expect(html).toContain('gh-state--pr-merged">Merged</span>')
    expect(html).toContain('feat(site): floating glass header menu and taller Team &amp; FAQ sections')
    expect(html).toContain('<code class="gh-ref">#30</code>')
    expect(html).toContain('<code class="gh-ref">#235</code>')
    expect(html).toContain('<b>pphat.me</b>')
    expect(html).not.toMatch(/href="\/(?!\/)/)
  })

  it('calibrates heatmap intensity levels across quantiles despite large outlier days', () => {
    const raw = [
      { date: '2026-12-01', count: 0 },
      { date: '2026-12-02', count: 3 },
      { date: '2026-12-03', count: 8 },
      { date: '2026-12-04', count: 14 },
      { date: '2026-12-05', count: 22 },
      { date: '2026-12-06', count: 36 },
      { date: '2026-12-07', count: 337 },
    ]
    const { days, activeDays, streakDays } = calibrateDays(raw)
    expect(activeDays).toBe(6)
    expect(streakDays).toBe(6)
    expect(new Set(days.map((d) => d.level))).toEqual(new Set([0, 1, 2, 3, 4]))
  })

  it('renders a clean fallback shell when no loader data is supplied', () => {
    const html = renderToString(<GitHubSection />)
    expect(html).toContain('id="github-title">GitHub activities</h2>')
    expect(html).toContain('href="https://github.com/pphatdev"')
  })
})
