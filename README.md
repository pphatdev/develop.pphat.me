# pphat.dev

Landing page for [api.pphat.me](https://api.pphat.me), built with TanStack Start and deployed to
Cloudflare Workers through the Cloudflare Vite plugin. Browsers that open `https://api.pphat.me/`
are redirected here; API clients still get the JSON welcome payload. The old domain,
`develop.pphat.me`, answers every request with a 301 to the same path on `pphat.dev`
(`src/redirect.ts`).

The `/` route (`src/features/home/route.tsx`) server-renders and hydrates the services page in
`src/features/home/components/HomePage.tsx` (content in `content.ts`), with libraries.dev effects. The footer reads the API's version from `https://api.pphat.me/`, cached for 5 minutes.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server on http://localhost:3000 |
| `pnpm build` / `pnpm preview` | Build, then serve the built Worker locally |
| `pnpm test` | Unit tests for the page |
| `pnpm deploy` | Build and `wrangler deploy` (custom domains `pphat.dev`, and `develop.pphat.me` for the redirect; both zones live in the pphat.kits account) |
| `pnpm docs:home [path]` | Regenerate `src/features/home/components/collection.generated.ts` from the api.pphat.me collection (default `../api.pphat.me`) |
| `pnpm cf-typegen` | Regenerate `worker-configuration.d.ts` after changing `wrangler.jsonc` |
