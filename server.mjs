import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const pages = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['manifest.webmanifest', 'application/manifest+json'],
  ['sw.js', 'text/javascript; charset=utf-8'],
  ...['apple-touch-icon.png', 'icon-192.png', 'icon-512.png'].map(name => [name, 'image/png'])
])

export function localServer() {
  return createServer(async (req, res) => {
    const path = req.url.split('?')[0]
    const name = path === '/' ? 'index.html' : path.slice(1)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Cache-Control', 'no-store')
    if (req.headers.host !== '127.0.0.1:' + req.socket.localPort ||
        !['GET','HEAD'].includes(req.method) || !pages.has(name)) {
      res.writeHead(404).end()
      return
    }
    try {
      const data = await readFile(new URL('./public/' + name, import.meta.url))
      res.writeHead(200, {'Content-Type': pages.get(name)}).end(data)
    } catch {
      res.writeHead(500).end()
    }
  })
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  localServer().listen(4173, '127.0.0.1', () => console.log('FinPlan http://127.0.0.1:4173/'))
}
