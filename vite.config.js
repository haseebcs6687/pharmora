import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

/** Serves the Vercel functions in api/ while `npm run dev` is running. */
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), ''), { ...process.env })
      server.middlewares.use(async (req, res, next) => {
        const name = /^\/api\/([a-z]+)$/.exec((req.url || '').split('?')[0])?.[1]
        if (!name) return next()
        try {
          const handler = (await server.ssrLoadModule(`/api/${name}.js`))[req.method]
          if (!handler) {
            res.statusCode = 405
            return res.end()
          }
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const response = await handler(
            new Request(`http://localhost${req.url}`, {
              method: req.method,
              headers: req.headers,
              body: chunks.length ? Buffer.concat(chunks) : undefined,
            }),
          )
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(await response.text())
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localApi()],
  test: { environment: 'node', testTimeout: 30_000 },
})
