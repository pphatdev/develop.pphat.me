/**
 * The Worker's entry: TanStack Start's handler, behind the redirect from the old domain
 * (src/redirect.ts). TanStack Start picks this file up as the server entry by its name.
 */

import handler, { createServerEntry } from '@tanstack/react-start/server-entry'
import { redirectFor } from './redirect'

export default createServerEntry({
  fetch(request, opts) {
    const to = redirectFor(new URL(request.url))
    if (to) return Response.redirect(to, 301)
    return handler.fetch(request, opts)
  },
})
