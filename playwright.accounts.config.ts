import { defineConfig } from '@playwright/test'
import { returningVisitor } from './scripts/playwright-storage'

export default defineConfig({
  testDir: './e2e-accounts', outputDir: './account-test-results', fullyParallel: true, workers: 2, retries: 0, reporter: 'list', timeout: 60000,
  use: { baseURL: 'http://127.0.0.1:5176', storageState: returningVisitor('http://127.0.0.1:5176'), channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true, viewport: { width: 1440, height: 1080 }, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  webServer: { command: 'node node_modules/vite/bin/vite.js --mode test --host 127.0.0.1 --port 5176 --strictPort', url: 'http://127.0.0.1:5176', reuseExistingServer: false, env: { FLAMESCION_TEST_CLOUD: '1', FLAMESCION_TEST_ACCOUNTS: '1' } },
})
