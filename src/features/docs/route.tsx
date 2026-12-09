import { createFileRoute } from '@tanstack/react-router'
import DocsPage from '@/features/docs/components/DocsPage'

const URL = 'https://develop.pphat.me/docs'
const TITLE = 'Docs · api.pphat.me'
const DESCRIPTION = 'Get started with api.pphat.me: base URL, Bearer authentication, list pagination, rate limits and llms.txt, with curl examples.'

export const Route = createFileRoute('/docs')({
    head: () => ({
        meta: [
            { title: TITLE },
            { name: 'description', content: DESCRIPTION },
            { property: 'og:type', content: 'article' },
            { property: 'og:site_name', content: 'api.pphat.me' },
            { property: 'og:url', content: URL },
            { property: 'og:title', content: TITLE },
            { property: 'og:description', content: DESCRIPTION },
            { name: 'twitter:card', content: 'summary' },
        ],
        links: [{ rel: 'canonical', href: URL }],
    }),
    component: DocsPage,
})
