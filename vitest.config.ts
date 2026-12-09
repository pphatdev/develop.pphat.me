import { defineConfig } from 'vitest/config'

// Plain Node unit tests: keep the Cloudflare/TanStack Vite plugins out of the test run.
export default defineConfig({
  test: { include: ['test/**/*.test.ts'] },
})
