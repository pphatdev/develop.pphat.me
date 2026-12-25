import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import HomePage from '../src/features/home/components/HomePage'
import { AGENTS, AGENT_PORTAL, AGENT_SEO, EMAIL, FAQS, TELEGRAM_URL, PACKAGES, PROJECTS, PROJECT_COUNT, SERVICES, STACK, TEAM } from '../src/features/home/content'
import { STORIES } from '../src/features/home/components/AgentBuild'
import { OG_IMAGE, SEO_DESCRIPTION, STRUCTURED_DATA, homeHead, jsonLd } from '../src/features/home/seo'

const html = renderToString(<HomePage />)
const head = homeHead('/assets/home.css')

describe('services page', () => {
  it('renders a Back-to-top link, hidden until the page scrolls', () => {
    expect(html).toContain('<a class="back-to-top" href="#top" aria-label="Back to top">')
    expect(html).toContain('id="top"')
  })

  it('leads the hero with the slide CTA, the team, the stack marquee and an empty fluid canvas', () => {
    expect(html).toContain('<a class="btn btn--slide" href="https://pphat.me/contact"><span class="btn-slide-label">Start a project</span>')
    expect(html).toContain(`<b>A team of <!-- -->${TEAM.length}</b>`)
    expect(html).toContain(`<span>${PROJECT_COUNT}<!-- --> projects shipped</span>`)
    // The tools are listed once for screen readers; the loop's second copy is hidden.
    expect(html).toContain('<ul class="marquee-track" aria-label="Tech stack">')
    expect(html).toContain('<ul class="marquee-track" aria-hidden="true">')
    expect(html).toMatch(/<div class="hero-fluid" aria-hidden="true"><canvas aria-hidden="true"><\/canvas><\/div>/)
  })

  it('server-renders the plain fallbacks of every effect', () => {
    // Metal and the bot canvases paint only after hydration; the server sends usable markup.
    expect(html).toContain('beam-card')
    expect(html.match(/<canvas[^>]*data-bot-avatar/g)).toHaveLength(AGENTS.length)
    expect(html).toContain('<span class="metal-line">built end to end.</span>')
    expect(html).not.toMatch(/<script/)
  })

  it('renders the self-building portal at its opening frame, with every agent cursor at rest', () => {
    const heroHtml = html.slice(0, html.indexOf('<section class="section" id="services"'))
    expect(heroHtml).toContain('aria-roledescription="carousel"')
    expect(heroHtml).toContain(`aria-label="Example build: ${AGENT_PORTAL.label}"`)
    // The server sends only the current slide: one story, one build, no tabs.
    expect(heroHtml.match(/class="ab-slide[ "]/g)).toHaveLength(1)
    expect(heroHtml).toContain(`<span class="ab-story">${AGENT_PORTAL.label}</span>`)
    expect(heroHtml).not.toContain('role="tab"')
    // No prev / next arrows: page scrolling and the peeks move between stories.
    expect(heroHtml).not.toContain('ab-arrow')
    for (const l of [AGENT_SEO.label]) expect(heroHtml).not.toContain(`>${l}<`)
    expect(heroHtml).toContain('Example build')
    expect(heroHtml).toContain('Reading the brief')
    expect(heroHtml).not.toContain(AGENT_PORTAL.done)
    expect(heroHtml).toContain(AGENT_PORTAL.brief)
    expect(heroHtml.match(/class="ab-cursor[ "]/g)).toHaveLength(AGENT_PORTAL.agents.length)
    for (const a of AGENT_PORTAL.agents) expect(heroHtml).toContain(`<span class="ab-name">${a.name}</span>`)
    expect(heroHtml).not.toContain('class="ab-say"')
    expect(heroHtml).not.toContain('class="ab-burst"')
    // Nothing is built yet: no hero, not published, the blocks wait in the dock.
    expect(heroHtml).not.toContain('class="ab-hero"')
    expect(heroHtml).not.toContain(`https://${AGENT_PORTAL.portal.url}`)
    expect(heroHtml).not.toContain('is-live')
    expect(heroHtml).toContain('ab-site-header is-out')
    expect(heroHtml).toContain('ab-cards is-out')
    for (const t of AGENT_PORTAL.tasks) expect(t.say.length).toBeGreaterThan(0)
  })

  it('scripts every story: each task taken in order, everything placed before the board clears', () => {
    for (const st of STORIES) {
      const times = st.script.map(([t]) => t)
      expect(Math.max(...times)).toBeLessThan(st.loopMs)
      // Run the script: every task starts, in order, and the story ends done.
      let s = st.start
      const seen: number[] = []
      for (const [, step] of [...st.script].sort((a, b) => a[0] - b[0])) {
        s = step(s)
        if (seen[seen.length - 1] !== s.task) seen.push(s.task)
      }
      expect(seen).toEqual([...st.tasks.keys(), st.tasks.length])
      expect(s.clearing).toBe(true)
      expect(renderToString(<st.Board s={st.final} />)).not.toContain('ab-burst')
    }
  })

  it('has the head tags search engines and link previews read', () => {
    const meta = Object.fromEntries(head.meta.map((m) => [('property' in m ? m.property : 'name' in m ? m.name : 'title') as string, 'content' in m ? m.content : m.title]))
    expect(meta['og:title']).toBe('PPhat · Web apps, APIs and AI agents')
    expect(meta['og:url']).toBe('https://pphat.dev/')
    expect(meta['og:image']).toBe(OG_IMAGE)
    expect(meta['twitter:card']).toBe('summary_large_image')
    expect(meta['twitter:image']).toBe(OG_IMAGE)
    expect(SEO_DESCRIPTION.length).toBeGreaterThanOrEqual(50)
    expect(SEO_DESCRIPTION.length).toBeLessThanOrEqual(160)
    expect(head.links).toContainEqual({ rel: 'canonical', href: 'https://pphat.dev/' })
    expect(head.links.map((l) => l.href)).toContain('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Inter:wght@400;500&family=Roboto+Mono:wght@400;500&display=swap')
  })

  it('embeds valid schema.org data listing every service, project, team member and FAQ', () => {
    const block = head.scripts[0]
    expect(block.type).toBe('application/ld+json')
    const data = JSON.parse(block.children)
    expect(data['@graph'].map((n: { '@type': string }) => n['@type'])).toEqual([
      'WebSite',
      'WebPage',
      'ProfessionalService',
      'Person',
      'ItemList',
      'FAQPage',
    ])
    const service = data['@graph'].find((n: { '@type': string }) => n['@type'] === 'ProfessionalService')
    const projects = data['@graph'].find((n: { '@type': string }) => n['@type'] === 'ItemList')
    const faq = data['@graph'].find((n: { '@type': string }) => n['@type'] === 'FAQPage')
    expect(service.hasOfferCatalog.itemListElement).toHaveLength(SERVICES.length)
    expect(service.member).toHaveLength(TEAM.length)
    expect(projects.itemListElement).toHaveLength(PROJECTS.length)
    expect(faq.mainEntity).toHaveLength(FAQS.length)
    expect(jsonLd(STRUCTURED_DATA)).not.toContain('<')
  })

  it('links only to absolute URLs and in-page anchors', () => {
    expect(html).not.toMatch(/href="\/(?!\/)/)
    for (const id of ['services', 'work', 'stack', 'agents', 'pricing']) {
      expect(html).toContain(`href="#${id}"`)
      expect(html).toContain(`id="${id}"`)
    }
  })

  it('shows every service, project, stack group, agent block and FAQ', () => {
    for (const s of SERVICES) expect(html).toContain(`<h3>${s.title}</h3>`)
    for (const p of PROJECTS) expect(html).toContain(`href="${p.url}"`)
    for (const g of STACK) expect(html).toContain(`<li>${g.area}<!-- -->: <!-- -->${g.tools.join(', ')}</li>`)
    const agentsSection = html.slice(html.indexOf('id="agents"'), html.indexOf('id="team"'))
    expect(agentsSection.match(/class="step-card"/g)).toHaveLength(AGENTS.length)
    expect(html.match(/<details>/g)).toHaveLength(FAQS.length)
  })

  it('gives every section a scroll path', () => {
    const paths = { services: 'down', work: 'diagonal', stack: 'curve', agents: 'left', team: 'hook', pricing: 'curve', faq: 'down', contact: 'down' }
    for (const [id, path] of Object.entries(paths)) expect(html).toMatch(new RegExp(`id="${id}" data-scroll="${path}"`))
  })

  it('shows the team section with every member', () => {
    expect(html).toContain('id="team-title">The people behind every build</h2>')
    expect(html.match(/class="team-hang"/g)).toHaveLength(TEAM.length + 1)
    for (const m of TEAM) {
      expect(html).toContain(`<span class="team-hang-role">${m.role.replace(/&/g, '&amp;')}</span>`)
      if (m.photo) {
        const expectedPhoto = m.photo.replace(/size=\d+/, 'size=460').replace(/&/g, '&amp;')
        expect(html).toContain(`src="${expectedPhoto}"`)
      }
      if (m.url) expect(html).toContain(`href="${m.url}"`)
    }
    expect(html.match(/class="team-hang-photo/g)).toHaveLength(TEAM.length)
  })

  it('asks for a quote while no packages are priced', () => {
    expect(PACKAGES).toHaveLength(0)
    expect(html).toContain('Every project gets its own quote')
    expect(html).not.toContain('price-card')
  })

  it('publishes only the public contact email, and no account data', () => {
    // The contact section links the address from pphat.me/contact; nothing else may appear
    // (form placeholders like jane@company.com are example hints, not published addresses).
    expect(html).toContain(`href="mailto:${EMAIL}"`)
    expect(html).toContain(`href="${TELEGRAM_URL}"`)
    const withoutPlaceholders = html.replace(/placeholder="[^"]*"/g, '')
    expect(withoutPlaceholders.split(EMAIL).join('')).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/)
    expect(html).not.toMatch(/password_hash|refreshToken/)
  })
})
