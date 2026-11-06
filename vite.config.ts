import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import type { ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'
import { cloudTestPlugin } from './server/test-plugin'
import { traditionalUiPlugin } from './scripts/i18n-plugin.ts'
import { referenceUiPlugin } from './scripts/reference-ui-plugin.ts'
import { petitionTestPlugin } from './_temp_10043/server/test-plugin.ts' // TEMP-10043 removable isolated-service hook

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.FLAMESCION_CLOUD_URL || 'https://kiana-planflamescion-applymaster.netlify.app'
  const targetUrl = new URL(target)
  if (targetUrl.protocol !== 'https:' && !(mode === 'test' && ['127.0.0.1', 'localhost'].includes(targetUrl.hostname))) throw new Error('云端代理目标必须使用 HTTPS。')
  const proxy: Record<string, ProxyOptions> = { '/api/cloud': {
    target: targetUrl.origin, changeOrigin: true,
    configure(server) {
      server.on('proxyReq', request => { request.setHeader('origin', targetUrl.origin) })
      server.on('proxyRes', response => {
        // Only the loopback development proxy removes Secure. Production cookies always stay Secure.
        if (response.headers['set-cookie']) response.headers['set-cookie'] = response.headers['set-cookie'].map(cookie => cookie.replace(/;\s*Secure\b/gi, ''))
      })
    },
  } }
  return {
  plugins: [react(), traditionalUiPlugin(), referenceUiPlugin(), ...(mode === 'test' && env.FLAMESCION_TEST_10043 === '1' ? [petitionTestPlugin()] : mode === 'test' && env.FLAMESCION_TEST_CLOUD === '1' ? [cloudTestPlugin(false, { enabled: env.FLAMESCION_TEST_ACCOUNTS === '1' })] : [])],
  server: { host: '127.0.0.1', proxy, watch: { ignored: ['**/test-results/**', '**/cloud-test-results/**', '**/account-test-results/**', '**/playwright-report/**'] } },
  preview: { host: '127.0.0.1', proxy },
  test: {
    include: ['src/**/*.test.{ts,tsx}', 'server/**/*.test.ts', '_temp_10043/**/*.test.ts'], // TEMP-10043 removable test hook
    environment: 'node',
  },
  }
})
