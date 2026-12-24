---
name: architecture
description: >-
    Feature-owned routes with a shared kernel. Load when adding a page, adding
    or renaming a route, extracting reusable code, or touching
    src/routes.virtual.ts, src/features/**, src/shared/**,
    scripts/generate-routes.mjs, tsr.config.json, or vite.config.ts router
    options. Covers the directory structure, createFileRoute placement,
    virtual route mapping, path aliases (@/, #/), and route generation.
metadata:
    type: project
    project: develop.pphat.me
sources:
    - src/routes.virtual.ts
    - src/routes/__root.tsx
    - src/features/**
    - scripts/generate-routes.mjs
    - vite.config.ts
    - tsr.config.json
---

# develop.pphat.me Architecture

Documentation site for [api.pphat.me](https://api.pphat.me), built with TanStack Start and deployed to Cloudflare Workers. Feature-first layout: each feature owns its route file and its UI; `src/routes/` only holds the root document (`__root.tsx`). URL → file mapping lives in `src/routes.virtual.ts` using `@tanstack/virtual-file-routes`. Code used by more than one feature lives in `src/shared/`.

---

## 1. Directory Structure Pattern

```
src/
  features/                     # Feature modules (feature-first pattern)
    home/                       # API documentation landing page, mounted at `/`
      components/
        home.view.ts            # Server-rendered, script-free HTML document
      route.tsx                 # createFileRoute('/') with the GET server handler
    <feature>/                  # Standard standalone feature pattern
      components/               # Feature-specific views & subcomponents (<Name>Page.tsx)
      route.tsx                 # createFileRoute(...) — imported by routes.virtual.ts
    <cluster>/<sub-feature>/    # Nested / grouped feature domain pattern
      components/
      route.tsx
  shared/                       # Shared kernel across features. Never imports features.
    components/                 # Reusable UI
    lib/                        # Shared utilities
    hooks/                      # Shared custom hooks
  routes/
    __root.tsx                  # Root route: document head and shell
  routes.virtual.ts             # URL → feature route file mapping (source of truth)
  router.tsx                    # getRouter(): createRouter(...) with the generated route tree
  routeTree.gen.ts              # Generated — do not edit manually
  styles.css                    # Tailwind CSS v4 entry
scripts/
  generate-routes.mjs           # Programmatic route generator (reads tsr.config.json)
test/                           # Vitest unit tests (plain Node, no Vite plugins)
```

`src/shared/` is created when the first piece of code is needed by two features; until then, code stays in its feature.

---

## 2. Rules

- **Features never import other features.** Two features needing the same code must promote it to `src/shared/`.
- **`shared/` never imports `features/`.**
- **URL strings are set in `routes.virtual.ts`, not by directory location.** Only `routes.virtual.ts` decides what URL a `route.tsx` mounts at.
- **Path aliases**: use `@/` (or `#/`) for imports from `./src/*` instead of `../../` across feature boundaries. Tests in `test/` import with relative paths, because `vitest.config.ts` does not load the path aliases.

---

## 3. Adding a New Feature Route

1. Scaffold the feature folder:
   ```
   src/features/<feature-name>/
     components/<Name>Page.tsx
     route.tsx
   ```

2. Declare `route.tsx` with the literal `createFileRoute` call:
   ```tsx
   import { createFileRoute } from '@tanstack/react-router'
   import <Name>Page from '@/features/<feature-name>/components/<Name>Page'

   export const Route = createFileRoute('/<url-path>')({ component: <Name>Page })
   ```

3. Register it in `src/routes.virtual.ts`:
   ```ts
   import { index, route, rootRoute } from '@tanstack/virtual-file-routes'

   export default rootRoute('routes/__root.tsx', [
       index('features/home/route.tsx'),
       route('/<url-path>', 'features/<feature-name>/route.tsx'),
   ])
   ```

4. Regenerate the route tree:
   ```bash
   pnpm generate-routes
   ```

---

## 4. Gotchas

- **Never edit `src/routeTree.gen.ts`.** `pnpm generate-routes` and the Vite dev/build regenerate it.
- **Vite config and TSR config must stay in sync.** `vite.config.ts` (`tanstackStart({ router: { routesDirectory, virtualRouteConfig } })`) and `tsr.config.json` must both point to `./src` and `./src/routes.virtual.ts`.
- **The `/` route bypasses React.** `features/home/route.tsx` returns the HTML from `renderHome()` through a `server.handlers.GET` handler with a strict CSP (`script-src 'none'`), so the home page must stay script-free.
