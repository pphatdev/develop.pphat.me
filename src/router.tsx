import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import { createIsomorphicFn } from '@tanstack/react-start'
import { setResponseHeader } from '@tanstack/react-start/server'
import { routeTree } from '@/routeTree.gen'

/**
 * Content-Security-Policy for every page. Scripts need the per-request nonce that the
 * router stamps on its own hydration scripts, so no other inline script can run.
 * Styles stay 'unsafe-inline': border-beam and metal-fx inject their own <style> tags.
 */
const csp = (nonce: string) =>
  [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    'font-src https://fonts.gstatic.com',
    "img-src 'self' data: blob: https:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; ')

/**
 * On the server: a fresh nonce per request, sent in the CSP header (production only,
 * since Vite's dev server injects inline scripts). In the browser: no nonce needed.
 */
const scriptNonce = createIsomorphicFn()
  .server(() => {
    const nonce = crypto.randomUUID().replace(/-/g, '')
    if (import.meta.env.PROD) {
      setResponseHeader('Content-Security-Policy', csp(nonce))
      setResponseHeader('X-Content-Type-Options', 'nosniff')
      setResponseHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
      setResponseHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
      setResponseHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
    }
    return nonce
  })
  .client(() => undefined)

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    ssr: { nonce: scriptNonce() },
  })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
