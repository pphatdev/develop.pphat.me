#!/usr/bin/env node
/**
 * Programmatic tsr wrapper: regenerates src/routeTree.gen.ts from src/routes.virtual.ts
 * (via tsr.config.json) and waits for the write to finish before exiting.
 *
 * The footer repeats the Register block that the TanStack Start Vite plugin appends,
 * so this script and `vite dev` / `vite build` write the same file.
 */
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Generator, getConfig } from '@tanstack/router-generator'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const START_FOOTER = [
    "import type { getRouter } from './router.tsx'",
    "import type { createStart } from '@tanstack/react-start'",
    "declare module '@tanstack/react-start' {",
    '  interface Register {',
    '    ssr: true',
    '    router: Awaited<ReturnType<typeof getRouter>>',
    '  }',
    '}',
].join('\n')

const config = getConfig({ routeTreeFileFooter: [START_FOOTER] }, root)

await new Generator({ config, root }).run()
console.log(`Generated ${config.generatedRouteTree}`)
