import { defineConfig } from '@playwright/test'
const prod = !!process.env.PREVIEW
const baseURL = 'http://127.0.0.1:' + (prod ? process.env.PREVIEW_PORT || 4185 : 5185)
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  timeout: 60000,
  use: {
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    baseURL,
    viewport: { width: 1366, height: 768 },
    screenshot: 'only-on-failure',
  },
  globalSetup: './tests/server.ts',
})
