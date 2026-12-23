import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import DocsPage, { LISTED_REQUESTS, SECTIONS } from '../src/features/docs/components/DocsPage'
import { COLLECTION } from '../src/features/home/components/collection.generated'

const html = renderToString(<DocsPage />)

describe('docs page', () => {
  it('has a sidebar link and a section for every part of the page', () => {
    for (const s of SECTIONS) {
      expect(html).toContain(`href="#${s.id}"`)
      expect(html).toContain(`id="${s.id}"`)
    }
    expect(html).toContain('<h1>api.pphat.me</h1>')
    expect(html).toContain('aria-current="page"')
  })

  it('lists every feature of the API collection, closed by default', () => {
    expect(html.match(/<details/g)).toHaveLength(COLLECTION.length)
    expect(html).not.toMatch(/<details[^>]* open/)
    expect(html).toContain(`${LISTED_REQUESTS}<!-- --> requests across <!-- -->${COLLECTION.length}<!-- --> features.`)
    expect(html).toContain('/v1/api/articles')
    expect(html).toMatch(/class="method method--get">GET</)
  })

  it('has a copy button on every code block', () => {
    const blocks = html.match(/class="code-block"/g) ?? []
    expect(blocks.length).toBe(4)
    expect(html.match(/aria-label="Copy code"/g)).toHaveLength(blocks.length)
  })

  it('shows the Bearer token example and no real credentials', () => {
    expect(html).toContain('Authorization: Bearer $TOKEN')
    expect(html).not.toMatch(/eyJ[A-Za-z0-9_-]{10,}/)
  })
})
