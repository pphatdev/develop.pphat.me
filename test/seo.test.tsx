import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { renderToString } from 'react-dom/server'
import HomePage from '../src/features/home/components/HomePage'
import { FAQS, GITHUB_URL, LINKEDIN_URL, PROJECTS, SERVICES, TEAM, TELEGRAM_URL, X_URL } from '../src/features/home/content'
import {
  OG_IMAGE,
  OG_IMAGE_ALT,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  SEO_DESCRIPTION,
  SEO_TITLE,
  SITE,
  SITE_ICON_LINKS,
  STRUCTURED_DATA,
  TWITTER_HANDLE,
  homeHead,
} from '../src/features/home/seo'

const ROOT = join(import.meta.dirname, '..')
const PUBLIC = join(ROOT, 'public')

describe('SEO assets and metadata', () => {
  const head = homeHead('/assets/home.css')
  const meta = Object.fromEntries(
    head.meta.map((m) => [
      ('property' in m ? m.property : 'name' in m ? m.name : 'title') as string,
      'content' in m ? m.content : m.title,
    ]),
  )

  it('keeps title and meta description within search engine snippet budgets', () => {
    expect(SEO_TITLE.length).toBeGreaterThanOrEqual(20)
    expect(SEO_TITLE.length).toBeLessThanOrEqual(60)
    expect(SEO_DESCRIPTION.length).toBeGreaterThanOrEqual(110)
    expect(SEO_DESCRIPTION.length).toBeLessThanOrEqual(160)
  })

  it('sets complete Open Graph and Twitter summary_large_image tags', () => {
    expect(meta['og:type']).toBe('website')
    expect(meta['og:url']).toBe(SITE)
    expect(meta['og:image']).toBe(OG_IMAGE)
    expect(meta['og:image:secure_url']).toBe(OG_IMAGE)
    expect(meta['og:image:type']).toBe('image/png')
    expect(meta['og:image:width']).toBe(OG_IMAGE_WIDTH)
    expect(meta['og:image:height']).toBe(OG_IMAGE_HEIGHT)
    expect(meta['og:image:alt']).toBe(OG_IMAGE_ALT)

    expect(meta['twitter:card']).toBe('summary_large_image')
    expect(meta['twitter:site']).toBe(TWITTER_HANDLE)
    expect(meta['twitter:creator']).toBe(TWITTER_HANDLE)
    expect(meta['twitter:url']).toBe(SITE)
    expect(meta['twitter:title']).toBe(SEO_TITLE)
    expect(meta['twitter:description']).toBe(SEO_DESCRIPTION)
    expect(meta['twitter:image']).toBe(OG_IMAGE)
    expect(meta['twitter:image:alt']).toBe(OG_IMAGE_ALT)
  })

  it('ships real crawlable favicon, manifest and Open Graph image files on disk', () => {
    const requiredFiles = [
      'og.png',
      'favicon.svg',
      'favicon-48x48.png',
      'favicon.ico',
      'apple-touch-icon.png',
      'icon-192.png',
      'icon-512.png',
      'site.webmanifest',
      'robots.txt',
      'sitemap.xml',
      'llms.txt',
    ]
    for (const file of requiredFiles) {
      const fullPath = join(PUBLIC, file)
      expect(existsSync(fullPath), `missing public/${file}`).toBe(true)
      expect(statSync(fullPath).size, `empty public/${file}`).toBeGreaterThan(0)
    }

    // Head links point to crawlable URLs (never only a data: URI)
    for (const link of SITE_ICON_LINKS) {
      expect(head.links).toContainEqual(link)
      expect(link.href.startsWith('/')).toBe(true)
      expect(existsSync(join(PUBLIC, link.href.slice(1)))).toBe(true)
    }

    // Web app manifest references existing icons
    const manifest = JSON.parse(readFileSync(join(PUBLIC, 'site.webmanifest'), 'utf8'))
    expect(manifest.start_url).toBe('/')
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2)
    for (const icon of manifest.icons) {
      expect(existsSync(join(PUBLIC, icon.src.replace(/^\//, '')))).toBe(true)
    }
  })

  it('ships valid robots.txt, sitemap.xml and llms.txt discovery files', () => {
    const robots = readFileSync(join(PUBLIC, 'robots.txt'), 'utf8')
    expect(robots).toContain('User-agent: *')
    expect(robots).toContain('Allow: /')
    expect(robots).toContain(`Sitemap: ${SITE}sitemap.xml`)

    const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8')
    expect(sitemap).toContain(`<loc>${SITE}</loc>`)
    expect(sitemap).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/)
    expect(sitemap).toContain(`<image:loc>${OG_IMAGE}</image:loc>`)

    const llms = readFileSync(join(PUBLIC, 'llms.txt'), 'utf8')
    expect(llms).toContain('# PPhat (pphat.dev)')
    expect(llms).toContain(SITE)
    for (const s of SERVICES) expect(llms).toContain(s.title)
    for (const p of PROJECTS) expect(llms).toContain(p.url)
    for (const m of TEAM) expect(llms).toContain(m.name)
    for (const f of FAQS) expect(llms).toContain(f.question)

    expect(head.links).toContainEqual({
      rel: 'alternate',
      type: 'text/plain',
      title: 'llms.txt',
      href: `${SITE}llms.txt`,
    })
  })

  it('cross-links all Schema.org entities cleanly without broken @id references', () => {
    const nodes = STRUCTURED_DATA['@graph']
    const ids = new Set(nodes.map((n) => n['@id']))
    // Also collect nested ImageObject @id
    for (const n of nodes) {
      if ('primaryImageOfPage' in n && n.primaryImageOfPage && typeof n.primaryImageOfPage === 'object' && '@id' in n.primaryImageOfPage) {
        ids.add(n.primaryImageOfPage['@id'] as string)
      }
    }
    const serialized = JSON.stringify(STRUCTURED_DATA)
    for (const match of serialized.matchAll(/"@id":"([^"]+)"/g)) {
      expect(ids.has(match[1]), `dangling @id reference: ${match[1]}`).toBe(true)
    }
  })

  it('does not load unused Google Fonts from src/styles.css', () => {
    const css = readFileSync(join(ROOT, 'src/styles.css'), 'utf8')
    expect(css).not.toContain('Fraunces')
    expect(css).not.toContain('Manrope')
    expect(css).not.toContain('fonts.googleapis.com')
  })

  it('marks owner profile links with rel="me" for cross-domain identity verification', () => {
    const html = renderToString(<HomePage />)
    for (const url of ['https://pphat.me', GITHUB_URL, LINKEDIN_URL, TELEGRAM_URL, X_URL]) {
      expect(html).toContain(`href="${url}" rel="me"`)
    }
  })
})
