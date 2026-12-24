import { createFileRoute } from '@tanstack/react-router'
import HomePage from '@/features/home/components/HomePage'
import { getGitHubActivity } from '@/features/home/github'
import { homeHead } from '@/features/home/seo'
import siteCss from '@/features/site/site.css?url'

/**
 * The services page. Server-rendered React, hydrated so the libraries-dev effects
 * (Liquid metal, Border beam, Bot avatars) can run; the CSP with a per-request
 * script nonce is set in src/router.tsx.
 */
export const Route = createFileRoute('/')({
  head: () => homeHead(siteCss),
  loader: () => getGitHubActivity(),
  component: Home,
})

function Home() {
  const github = Route.useLoaderData()
  return <HomePage github={github} />
}
