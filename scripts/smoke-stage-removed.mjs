import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readdir, readFile, realpath, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { chromium, expect } from '@playwright/test'
import { returningVisitor } from './returning-visitor.mjs'

// Replaces the retired stage smoke: test that old preferences cannot revive it in a real dist/restart.
const root = await realpath(tmpdir()), profile = await mkdtemp(join(root, 'flamescion-stage-removed-'))
const origin = 'http://127.0.0.1:4191'
const files = await readdir('dist', { recursive: true })
assert(!files.some(file => /pet-assets|\.pmx$|\.tga$/i.test(file)), 'Retired model assets must not ship')
for (const file of files.filter(file => /\.(?:js|css)$/.test(file))) {
  assert(!/mmd-parser|pet-companion|pet-canvas|pet-assets|FocalorsScene|KianaScene/.test(await readFile(join('dist', file), 'utf8')), `Retired runtime: ${file}`)
}
let server, context
async function start() {
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4191', '--strictPort'], { stdio: ['ignore', 'pipe', 'pipe'] })
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Stage-removal preview failed to start')), 15000)
    let output = ''
    const read = chunk => { output += String(chunk); if (output.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '').includes(origin)) { clearTimeout(timer); resolve() } }
    server.stdout.on('data', read); server.stderr.on('data', read)
    server.once('error', e => { clearTimeout(timer); reject(e) }); server.once('exit', code => { clearTimeout(timer); reject(new Error(`Preview exited ${code}`)) })
  })
}
async function stop() {
  const child = server; server = null
  if (!child || child.exitCode !== null || child.signalCode !== null) return
  const stopped = new Promise(resolve => child.once('exit', resolve)); child.kill(); await stopped
}
try {
  for (let run = 0; run < 2; run++) {
    await start()
    context = await chromium.launchPersistentContext(profile, { channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', viewport: { width: 320, height: 740 }, headless: true })
    await returningVisitor(context)
    if (run === 0) await context.addInitScript(() => localStorage.setItem('flamescion.pet.v1', JSON.stringify({ enabled: true, open: true, petId: 'qkiana', x: 0, y: 0 })))
    const page = context.pages()[0], requests = [], errors = []
    await page.route('**/*', route => { const url = new URL(route.request().url()); return url.origin !== origin || url.pathname.startsWith('/api/') ? route.abort() : route.continue() })
    page.on('request', r => { if (/pet-assets|\.pmx/.test(r.url())) requests.push(r.url()) }); page.on('pageerror', e => errors.push(e.message))
    await page.goto(origin); await expect(page.getByRole('heading', { name: '选择查看模式' })).toBeVisible()
    const before = await page.evaluate(() => localStorage.getItem('flamescion.applications.v1'))
    await expect(page.locator('.pet-opener, .pet-companion, .pet-canvas')).toHaveCount(0)
    await page.getByRole('button', { name: '说明书', exact: true }).click()
    await expect(page.locator('.user-manual-body .guide-section').first()).toBeVisible()
    await page.keyboard.press('Escape')
    expect(await page.evaluate(() => localStorage.getItem('flamescion.applications.v1'))).toBe(before)
    expect(await page.evaluate(() => localStorage.getItem('flamescion.pet.v1'))).not.toBeNull()
    expect(requests).toEqual([]); expect(errors).toEqual([])
    await context.close(); context = null; await stop()
  }
  console.log('PASS: retired stage has no shipped runtime/models, no entry or requests after browser and server restart; legacy preference is inert and archive unchanged.')
} finally {
  await context?.close(); await stop()
  const target = await realpath(profile)
  assert.equal(resolve(target, '..'), root); assert(basename(target).startsWith('flamescion-stage-removed-'))
  await rm(target, { recursive: true, force: true })
}
