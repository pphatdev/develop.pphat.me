/**
 * The site moved from develop.pphat.me to pphat.dev. A request on an old host gets a
 * permanent redirect to the same path and query on the new one, so links and search
 * rankings carry over. Used by the Worker's entry (src/server.ts).
 */

export const HOST = 'pphat.dev'
const OLD_HOSTS = new Set(['develop.pphat.me'])

/** The pphat.dev URL for a request on an old host, or null when none is needed. */
export function redirectFor(url: URL): string | null {
  if (!OLD_HOSTS.has(url.hostname)) return null
  const to = new URL(url)
  to.protocol = 'https:'
  to.hostname = HOST
  to.port = ''
  return to.toString()
}
