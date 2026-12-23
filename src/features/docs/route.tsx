import { createFileRoute } from '@tanstack/react-router'
import DocsPage from '@/features/docs/components/DocsPage'
import { FAVICON } from '@/features/home/seo'
import { SITE_FONT_LINKS } from '@/features/site/components/SiteChrome'
import siteCss from '@/features/site/site.css?url'
import docsCss from '@/features/docs/docs.css?url'

const URL = 'https://develop.pphat.me/docs'
const TITLE = 'API docs · api.pphat.me'
const DESCRIPTION = 'Get started with api.pphat.me: base URL, Bearer authentication, pagination, rate limits, llms.txt and every endpoint, with curl examples.'

export const Route = createFileRoute('/docs')({
    head: () => ({
        meta: [
            { title: TITLE },
            { name: 'description', content: DESCRIPTION },
            { name: 'theme-color', content: '#121212' },
            { name: 'color-scheme', content: 'dark' },
            { property: 'og:type', content: 'article' },
            { property: 'og:site_name', content: 'PPhat' },
            { property: 'og:url', content: URL },
            { property: 'og:title', content: TITLE },
            { property: 'og:description', content: DESCRIPTION },
            { name: 'twitter:card', content: 'summary' },
        ],
        links: [
            { rel: 'canonical', href: URL },
            { rel: 'icon', href: FAVICON },
            ...SITE_FONT_LINKS,
            { rel: 'stylesheet', href: siteCss },
            { rel: 'stylesheet', href: docsCss },
        ],
    }),
    component: DocsPage,
})
