import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import type { Context } from 'hono'

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
}

const FALLBACK_CONTENT_TYPE = 'application/octet-stream'
const INDEX_FILE = 'index.html'

async function isFile(filePath: string): Promise<boolean> {
  return stat(filePath)
    .then((info) => info.isFile())
    .catch(() => false)
}

function resolveInside(rootDir: string, requestPath: string): string | null {
  const relativePath = decodeURIComponent(requestPath).replace(/^\/+/, '')
  const filePath = path.resolve(rootDir, relativePath)
  const insideRoot = filePath === rootDir || filePath.startsWith(rootDir + path.sep)
  return insideRoot ? filePath : null
}

export function serveStaticApp(rootDir: string) {
  const root = path.resolve(rootDir)
  const indexFile = path.join(root, INDEX_FILE)

  return async (c: Context) => {
    const requested = resolveInside(root, c.req.path)
    const filePath = requested && (await isFile(requested)) ? requested : indexFile
    const contentType = CONTENT_TYPES[path.extname(filePath).toLowerCase()] ?? FALLBACK_CONTENT_TYPE
    return c.body(await readFile(filePath), 200, { 'Content-Type': contentType })
  }
}
