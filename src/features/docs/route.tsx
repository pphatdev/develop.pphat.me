import { createFileRoute } from '@tanstack/react-router'
import { renderHome } from '@/features/docs/components/home.view'

const API_ORIGIN = 'https://api.pphat.me'

/** The API's live version, read from its JSON root (cached at the edge for 5 minutes). */
async function apiVersion(): Promise<string> {
  try {
    const res = await fetch(`${API_ORIGIN}/`, {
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

/**
 * The landing page is a static, script-free HTML document (CSS + SVG animation only),
 * rendered on the server and returned as-is rather than through React.
 */
export const Route = createFileRoute('/')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const colo = (request as Request & { cf?: { colo?: string } }).cf?.colo
        const html = renderHome({ version: await apiVersion(), colo })
        return new Response(html, {
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=300',
            'Content-Security-Policy':
              "default-src 'self'; script-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data: https:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'strict-origin-when-cross-origin',
          },
        })
      },
    },
  },
})
