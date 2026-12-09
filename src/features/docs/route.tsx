import { createFileRoute } from '@tanstack/react-router'
import DocsPage from '@/features/docs/components/DocsPage'

export const Route = createFileRoute('/docs')({ head: () => ({ meta: [{ title: 'Docs · develop.pphat.me' }] }), component: DocsPage })
