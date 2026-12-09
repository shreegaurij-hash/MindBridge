import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getEchoConfigStatus, processEchoRequest } from './echoService.js'
import { loadLocalEnv } from './envLoader.js'
import { getFirebaseConfigStatus } from './firebaseAdapter.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')

loadLocalEnv(ROOT_DIR)

const PORT = Number(process.env.PORT || 3001)
const HELPLINES_PATH = path.join(ROOT_DIR, 'src', 'data', 'helplines.json')

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(payload))
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', (chunk) => {
      body += chunk
      if (body.length > 64 * 1024) {
        reject(new Error('Payload too large'))
      }
    })
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {})
      } catch {
        reject(new Error('Invalid JSON'))
      }
    })
    req.on('error', reject)
  })
}

export function createMindBridgeServer() {
  return http.createServer(async (req, res) => {
    const urlPath = (req.url || '/').split('?')[0]

    if (req.method === 'GET' && urlPath === '/api/health') {
      const echoStatus = getEchoConfigStatus()
      const firebaseStatus = getFirebaseConfigStatus()
      return sendJson(res, 200, {
        status: 'ok',
        aiConfigured: echoStatus.aiConfigured,
        provider: echoStatus.provider,
        firebaseConfigured: firebaseStatus.configured,
      })
    }

    if (req.method === 'GET' && urlPath === '/api/directory') {
      const raw = fs.readFileSync(HELPLINES_PATH, 'utf8')
      return sendJson(res, 200, { entries: JSON.parse(raw) })
    }

    if (req.method === 'POST' && urlPath === '/api/echo') {
      try {
        const body = await readRequestBody(req)
        const result = await processEchoRequest(body)
        return sendJson(res, 200, result)
      } catch (err) {
        return sendJson(res, 400, { error: err.message })
      }
    }

    return sendJson(res, 404, { error: 'Not found' })
  })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createMindBridgeServer()
  server.listen(PORT, () => {
    console.log(`MindBridge backend listening on http://localhost:${PORT}`)
  })
}
