import type { Plugin } from 'vite'
// @ts-expect-error JS module
import { handleSiteRequest, initData } from './server/site-api.mjs'

export function siteApiPlugin(): Plugin {
  return {
    name: 'site-api',
    configureServer(server) {
      initData()
      server.middlewares.use(async (req, res, next) => {
        const handled = await handleSiteRequest(req, res)
        if (!handled) next()
      })
    },
  }
}
