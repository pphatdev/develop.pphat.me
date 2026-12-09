import { describe, it, expect } from 'vitest'
import { renderHome } from '../src/features/home/components/home.view'
import { COLLECTION } from '../src/features/home/components/collection.generated'

const html = renderHome({ version: '9.9.9', colo: 'SIN' })

describe('landing page', () => {
  it('is a complete, script-free HTML document', () => {
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(html).toContain('rev v9.9.9')
    expect(html).toContain('colo SIN')
    // The only script tag is the JSON-LD data block, which never executes.
    expect(html.match(/<script(?! type="application\/ld\+json">)/g)).toBeNull()
  })

  it('has the head tags search engines and link previews read', () => {
    expect(html).toContain('<link rel="canonical" href="https://develop.pphat.me/">')
    expect(html).toContain('<meta property="og:url" content="https://develop.pphat.me/">')
    expect(html).toContain('<meta property="og:title" content="Behind the Science">')
    expect(html).toMatch(/<meta name="description" content="[^"]{50,160}">/)
  })

  it('embeds valid schema.org data', () => {
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    expect(blocks).toHaveLength(1)
    const data = JSON.parse(blocks[0][1])
    expect(data['@context']).toBe('https://schema.org')
    expect(data['@graph'].map((n: { '@type': string }) => n['@type'])).toEqual(['WebSite', 'WebAPI', 'Person'])
  })

  it('points at the API on its own host', () => {
    expect(html).toContain('https://api.pphat.me<em>/v1/api</em>')
    expect(html).toContain('href="https://api.pphat.me/llms.txt"')
    expect(html).not.toMatch(/href="\/(?!\/)/)
    expect(html).toContain('class="cta-btn" href="https://pphat.me"')
  })

  it('lists real requests from the API collection', () => {
    for (const feature of COLLECTION) {
      expect(html).toContain(`id="p-${feature.id}"`)
      expect(html).toContain(`for="f-${feature.id}"`)
    }
    expect(html).toContain('List Public Services')
    expect(html).toContain('/v1/api</span><wbr>/experiences<wbr>/timeline')
  })

  it('never publishes account data from the collection examples', () => {
    const emails = html.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? []
    for (const email of emails) expect(email).toMatch(/@example\.(com|org)$/)
    expect(html).not.toMatch(/password_hash|refreshToken&quot;: &quot;[^<]/)
  })
})
