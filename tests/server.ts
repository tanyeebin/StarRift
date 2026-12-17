import { createServer, preview } from 'vite'
import type { FullConfig } from '@playwright/test'
export default async function start(config: FullConfig) {
  const url = new URL(config.projects[0].use.baseURL!)
  const options = { host: url.hostname, port: Number(url.port), strictPort: true }
  if (process.env.PREVIEW) {
    const s = await preview({ preview: options })
    return async () => {
      await s.close()
    }
  }
  const s = await createServer({ server: options })
  await s.listen()
  return async () => {
    await s.close()
  }
}
