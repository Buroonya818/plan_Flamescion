import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

// Local visual proof of all generated palettes; these are application colours, not private source artwork.
const themes = JSON.parse(await readFile('src/data/universityThemes.json', 'utf8')).records
const universities = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1200 } })
  await page.route('**/*', route => route.abort())
  for (let at = 0; at < themes.length; at += 48) {
    const tiles = themes.slice(at, at + 48).map(theme => {
      const school = universities.find(row => row.id === theme.id)
      return `<article style="background:${theme.background}"><strong>${escape(school.nameEn)}</strong><b>已等待 33 天</b><small>网申进度 · 2026-10-01</small><footer><span>调整等待起点</span><em>删除项目计时</em></footer><code><i style="background:${theme.accent}"></i>${theme.accent} → ${theme.background}</code></article>`
    })
    await page.setContent(`<style>body{font:12px 'Segoe UI',sans-serif;color:#242c3e;background:white;display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin:10px}article{border:1px solid #ccd3de;border-radius:10px;padding:12px;min-height:152px;display:flex;flex-direction:column;gap:7px}strong{font-size:12px;line-height:1.4;min-height:34px}b{color:#225ea4;font-size:16px}small{color:#526277}footer{display:flex;justify-content:space-between;color:#234f8d;font-size:10px}em{color:#b42318;font-style:normal}code{font:10px monospace}i{display:inline-block;width:12px;height:12px;vertical-align:middle;margin-right:4px}</style>${tiles.join('')}`)
    await page.screenshot({ path: `test-results/theme-palette-${Math.floor(at / 48) + 1}.png`, fullPage: true })
  }
} finally { await browser.close() }
