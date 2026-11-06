import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e', outputDir: '../test-results/temp-10043', workers: 1, fullyParallel: false, retries: 0, timeout: 60000, reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:5184', channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true, viewport: { width: 1440, height: 1080 }, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: 'node node_modules/vite/bin/vite.js --mode test --host 127.0.0.1 --port 5184 --strictPort', url: 'http://127.0.0.1:5184', reuseExistingServer: false, cwd: process.cwd(), env: { FLAMESCION_TEST_10043: '1' } },
})
