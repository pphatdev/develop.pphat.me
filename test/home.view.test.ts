import { describe, it, expect } from 'vitest'
import { renderHome } from '../src/features/docs/components/home.view'
import { COLLECTION } from '../src/features/docs/components/collection.generated'

const html = renderHome({ version: '9.9.9', colo: 'SIN' })

describe('landing page', () => {
  it('is a complete, script-free HTML document', () => {
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(html).toContain('rev v9.9.9')
    expect(html).toContain('colo SIN')
    expect(html).not.toContain('<script')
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
