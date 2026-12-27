import http from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, extname, sep } from 'node:path'
const root = fileURLToPath(new URL('./dist', import.meta.url))
const types = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json'
}
const port = Number(process.env.PORT || 4173)
http
  .createServer((req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      const f = resolve(root, path === '/' ? 'index.html' : '.' + path)
      if (!f.startsWith(root + sep) || !['GET', 'HEAD'].includes(req.method) || !statSync(f).isFile())
        throw Error()
      res.writeHead(200, {
        'Content-Type': types[extname(f)] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': f.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache'
      })
      if (req.method === 'HEAD') res.end()
      else createReadStream(f).pipe(res)
    } catch {
      res.writeHead(404)
      res.end('Not found')
    }
  })
  .listen(port, process.env.HOST || '127.0.0.1', () => console.log('http://localhost:' + port))
