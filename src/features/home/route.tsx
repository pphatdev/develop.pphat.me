import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import HomePage from '@/features/home/components/HomePage'
import { API } from '@/features/home/seo'
import { homeHead } from '@/features/home/seo'
import siteCss from '@/features/site/site.css?url'

/** The API's live version, read from its JSON root (cached at the edge for 5 minutes). */
async function apiVersion(): Promise<string> {
  try {
    const res = await fetch(`${API}/`, {
      headers: { Accept: 'application/json' },
      cf: { cacheTtl: 300, cacheEverything: true },
    } as RequestInit)
    if (!res.ok) return 'latest'
    const body = (await res.json()) as { version?: unknown }
    return typeof body.version === 'string' ? body.version : 'latest'
  } catch {
    return 'latest'
  }
}

/** Footer data: the API version and the Cloudflare data center serving this request. */
const getServing = createServerFn({ method: 'GET' }).handler(async () => {
  const colo = (getRequest() as Request & { cf?: { colo?: string } }).cf?.colo
  return { version: await apiVersion(), colo }
})

/**
 * The services page. Server-rendered React, hydrated so the libraries-dev effects
 * (Liquid metal, Border beam, Bot avatars) can run; the CSP with a per-request
 * script nonce is set in src/router.tsx.
 */
export const Route = createFileRoute('/')({
  loader: () => getServing(),
  staleTime: 5 * 60_000,
  head: () => homeHead(siteCss),
  component: Home,
})

function Home() {
  const { version, colo } = Route.useLoaderData()
  return <HomePage version={version} colo={colo} />
}
