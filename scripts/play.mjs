// Validate only the locally built site before leaving the Vite preview running.
import { preview } from 'vite'
import { chromium } from '@playwright/test'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
const server = await preview({ preview: { host: '127.0.0.1', port: 4173, strictPort: true } })
const base = server.resolvedUrls.local[0]
try {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    const res = await page.goto(base, { timeout: 10000 })
    await page.getByText('开始旅程').waitFor({ timeout: 6000 })
    console.log(res.status(), await page.title())
    const files = readdirSync('dist', { recursive: true }).filter((f) => statSync('dist/' + f).isFile())
    for (const f of files) {
      const hash = await page.evaluate(
        async (s) => {
          const r = await fetch(s)
          if (!r.ok) throw Error(s)
          return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer())))
            .map((v) => v.toString(16).padStart(2, '0'))
            .join('')
        },
        f.replaceAll('\\', '/'),
      )
      if (
        hash !==
        createHash('sha256')
          .update(readFileSync('dist/' + f))
          .digest('hex')
      )
        throw Error(f)
    }
    await page.getByText('开始旅程').click()
    await page.getByText('星港据点').waitFor({ timeout: 4000 })
    if (errors.length) throw Error(errors.join('\n'))
    console.log(files.length, 'files matched via Chrome, no console errors', base)
  } finally {
    await browser.close()
  }
} catch (e) {
  await server.close()
  throw e
}
if (process.argv.includes('--check')) await server.close()
