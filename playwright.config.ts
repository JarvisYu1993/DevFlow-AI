import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:4127'
export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  use: { baseURL, channel: process.env.PW_CHANNEL || undefined },
  webServer: { command: 'pnpm dev --port 4127', url: baseURL, timeout: 120000 },
})
