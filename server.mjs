/* ==========================================================
   سيرفر «استشارة» المحلي — يعمل على حاسوب واحد وتتصل به الهواتف
   عبر نفس شبكة الواي فاي.

   لا يحتاج إنترنت، ولا تثبيت أي حزمة npm.
   المطلوب الوحيد: Node.js نسخة 22.5 أو أحدث.

   التشغيل:  node server.mjs
   ========================================================== */

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'
import { pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(__dirname, 'dist')
const DATA = path.join(__dirname, 'data')
/* المنفذ: --port 3001  أو  PORT=3001  أو 3000 افتراضياً */
function argPort() {
  const i = process.argv.indexOf('--port')
  if (i > -1 && process.argv[i + 1]) return Number(process.argv[i + 1])
  const p = process.argv.find((a) => /^--port=\d+$/.test(a))
  if (p) return Number(p.split('=')[1])
  return null
}

const PORT = argPort() || Number(process.env.PORT || 3000)
const HOST = process.env.HOST || '0.0.0.0'

/* ------------------------------ ألوان الطرفية ------------------------------ */

const C = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  green: '\x1b[32m', gold: '\x1b[33m', red: '\x1b[31m', cyan: '\x1b[36m',
}

/* ------------------------------ SQLite ------------------------------ */

let DatabaseSync
try {
  ;({ DatabaseSync } = await import('node:sqlite'))
} catch {
  console.error(`
${C.red}${C.bold}✘ نسخة Node.js عندك قديمة أو لا تدعم SQLite المدمج.${C.reset}

  المطلوب: Node.js 22.5 أو أحدث.
  نزّله من: https://nodejs.org

  نسختك الحالية: ${process.version}
`)
  process.exit(1)
}

fs.mkdirSync(DATA, { recursive: true })
const DB_FILE = path.join(DATA, 'istishara.db')
const sqlite = new DatabaseSync(DB_FILE)

// أداء أفضل للقراءة/الكتابة المتزامنة
try {
  sqlite.exec('PRAGMA journal_mode = WAL')
  sqlite.exec('PRAGMA synchronous = NORMAL')
  sqlite.exec('PRAGMA foreign_keys = ON')
} catch { /* تجاهل */ }

/* ------------------------------ محوّل D1 ------------------------------ */

/* D1 يقبل: نص، رقم، null. نطبّع القيم لتفادي أخطاء node:sqlite */
function norm(v) {
  if (v === undefined || v === null) return null
  if (typeof v === 'boolean') return v ? 1 : 0
  if (v instanceof Date) return v.toISOString()
  if (typeof v === 'object') return JSON.stringify(v)
  return v
}

/* نصوص SQL ثابتة تتكرّر كثيراً — نخزّن النسخ المُحضّرة */
const stmtCache = new Map()
function prep(sql) {
  let st = stmtCache.get(sql)
  if (st) return st
  try {
    st = sqlite.prepare(sql)
  } catch (err) {
    // node:sqlite يرفض عدة أوامر في نص واحد — ننفّذها منفصلة
    if (/multiple statements|more than one/i.test(String(err.message))) {
      const wrapped = {
        get: () => { sqlite.exec(sql); return undefined },
        all: () => { sqlite.exec(sql); return [] },
        run: () => { sqlite.exec(sql); return { changes: 0, lastInsertRowid: 0 } },
      }
      stmtCache.set(sql, wrapped)
      return wrapped
    }
    throw err
  }
  if (stmtCache.size > 400) stmtCache.clear()
  stmtCache.set(sql, st)
  return st
}

class Stmt {
  constructor(sql, params = []) {
    this.sql = sql
    this.params = params
  }
  bind(...values) {
    return new Stmt(this.sql, values.map(norm))
  }
  async first(col) {
    const row = prep(this.sql).get(...this.params)
    if (!row) return null
    return col ? (row[col] ?? null) : row
  }
  async all() {
    const rows = prep(this.sql).all(...this.params) || []
    return { results: rows, success: true, meta: { changes: 0, duration: 0 } }
  }
  async run() {
    const r = prep(this.sql).run(...this.params) || {}
    return {
      success: true,
      meta: {
        last_row_id: Number(r.lastInsertRowid || 0),
        changes: Number(r.changes || 0),
        duration: 0,
      },
    }
  }
}

class D1Adapter {
  prepare(sql) { return new Stmt(sql) }
  exec(sql) { sqlite.exec(sql); return { count: 0, duration: 0 } }
  async batch(statements) {
    const out = []
    for (const s of statements) out.push(await s.all())
    return out
  }
  async dump() { throw new Error('dump غير مدعوم محلياً') }
}

const DB = new D1Adapter()

/* ------------------------------ تحميل التطبيق ------------------------------ */

const workerPath = path.join(DIST, '_worker.js')
if (!fs.existsSync(workerPath)) {
  console.error(`
${C.red}${C.bold}✘ لم أجد مجلد dist/_worker.js${C.reset}
  تأكد أنك فككت الأرشيف كاملاً دون تغيير البنية.
  المسار المتوقع: ${workerPath}
`)
  process.exit(1)
}

const { default: worker } = await import(pathToFileURL(workerPath).href)

const ENV = {
  DB,
  CF_PAGES: '1',
  CF_PAGES_BRANCH: 'local',
  CF_PAGES_URL: `http://localhost:${PORT}`,
  ASSETS: { fetch: async () => new Response('', { status: 404 }) },
}

/* ------------------------------ الأصول الثابتة ------------------------------ */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
}

function serveStatic(pathname, res) {
  const rel = decodeURIComponent(pathname.replace(/^\/+/, ''))
  const file = path.join(DIST, rel)
  // منع الخروج من مجلد dist
  if (!file.startsWith(DIST)) return false
  let st
  try { st = fs.statSync(file) } catch { return false }
  if (!st.isFile()) return false

  const ext = path.extname(file).toLowerCase()
  const headers = {
    'content-type': MIME[ext] || 'application/octet-stream',
    'content-length': st.size,
    'cache-control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
    'x-content-type-options': 'nosniff',
  }
  // مهم: السماح للـ Service Worker بالتحكم في الجذر
  if (pathname === '/static/sw.js') {
    headers['service-worker-allowed'] = '/'
    headers['cache-control'] = 'no-cache'
  }
  res.writeHead(200, headers)
  if (ext === '.html' || st.size < 512 * 1024) {
    res.end(fs.readFileSync(file))
  } else {
    fs.createReadStream(file).pipe(res)
  }
  return true
}

/* ------------------------------ الخادم ------------------------------ */

const server = http.createServer(async (req, res) => {
  const proto = 'http'
  const host = req.headers.host || `localhost:${PORT}`
  const url = new URL(req.url, `${proto}://${host}`)

  // أصول ثابتة مباشرة من القرص (أسرع من المرور على الـ Worker)
  if (url.pathname.startsWith('/static/') || url.pathname === '/favicon.ico') {
    if (serveStatic(url.pathname, res)) return
  }

  // تحويل الطلب إلى Request يفهمه التطبيق
  const headers = new Headers()
  for (const [k, v] of Object.entries(req.headers)) {
    if (Array.isArray(v)) v.forEach((x) => headers.append(k, x))
    else if (v != null) headers.set(k, String(v))
  }
  headers.set('x-forwarded-proto', proto)
  headers.set('x-forwarded-host', host)

  let body
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    body = Readable.toWeb(req)
    // duplex مطلوب في Node عند إرسال جسم متدفق
  }

  let request
  try {
    request = new Request(url.toString(), {
      method: req.method,
      headers,
      body,
      duplex: body ? 'half' : undefined,
    })
  } catch {
    request = new Request(url.toString(), { method: 'GET', headers })
    request.method = req.method
  }

  let response
  try {
    response = await worker.fetch(request, ENV, {
      waitUntil() {},
      passThroughOnException() {},
    })
  } catch (err) {
    console.error(`${C.red}خطأ داخلي:${C.reset}`, err)
    if (!res.headersSent) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
    }
    res.end(JSON.stringify({ ok: false, error: 'حدث خطأ في الخادم المحلي' }))
    return
  }

  // الترويسات (مع دعم عدة Set-Cookie)
  const outHeaders = {}
  let cookies = []
  if (typeof response.headers.getSetCookie === 'function') {
    cookies = response.headers.getSetCookie()
  }
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() === 'set-cookie') return
    outHeaders[key] = value
  })
  if (cookies.length) outHeaders['set-cookie'] = cookies.length === 1 ? cookies[0] : cookies

  res.writeHead(response.status, outHeaders)

  if (req.method === 'HEAD' || !response.body) {
    res.end()
    return
  }

  // بث الرد (يدعم SSE للمحادثة والبريد اللحظي)
  const nodeStream = Readable.fromWeb(response.body)
  nodeStream.on('error', () => { try { res.end() } catch { /* */ } })
  res.on('close', () => { try { nodeStream.destroy() } catch { /* */ } })
  nodeStream.pipe(res)
})

/* ------------------------------ تشغيل مع بدائل للمنفذ ------------------------------ */

/*
  لو المنفذ مشغول، لا نُغلق النافذة. نجرّب المنافذ التالية تلقائياً.
  السبب: كثير من المستخدمين عندهم خدمة أخرى على 3000، وكان السيرفر
  ينتهي فوراً فيظنون أن «localhost لا يعمل».
*/
let activePort = PORT
let attempt = 0
const MAX_TRIES = 12

function tryListen(port) {
  activePort = port
  server.listen(port, HOST)
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' || err.code === 'EACCES') {
    attempt += 1
    if (attempt <= MAX_TRIES) {
      const next = PORT + attempt
      console.warn(
        `  ${C.gold}المنفذ ${activePort} مشغول — أجرّب ${next} …${C.reset}`
      )
      tryListen(next)
      return
    }
    console.error(`
${C.red}${C.bold}✘ لم أجد منفذاً فارغاً بعد ${MAX_TRIES} محاولة.${C.reset}
  أغلق البرامج التي تستخدم المنافذ ${PORT}-${PORT + MAX_TRIES} ثم أعد التشغيل.
`)
    process.exit(1)
    return
  }

  if (err.code === 'EADDRNOTAVAIL') {
    console.error(`
${C.red}${C.bold}✘ لا يمكن الارتباط بالعنوان ${HOST}.${C.reset}
  جرّب تشغيله على كل الواجهات:  HOST=0.0.0.0 node server.mjs
`)
    process.exit(1)
    return
  }

  console.error(`${C.red}خطأ في الخادم:${C.reset}`, err)
  process.exit(1)
})

/* ------------------------------ عنوان الشبكة ------------------------------ */

function lanAddresses() {
  const out = []
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const ni of list || []) {
      if (ni.family !== 'IPv4' || ni.internal) continue
      // 169.254.x.x = عنوان «رابط محلي» بلا راوتر — لا يفيد الهواتف
      if (ni.address.startsWith('169.254.')) continue
      out.push({ name, address: ni.address })
    }
  }
  // رتّب: عناوين الشبكات المنزلية أولاً (192.168 ثم 10 ثم 172.16-31)
  return out.sort((a, b) => {
    const score = (ip) => ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1
      : /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ? 2 : 3
    return score(a.address) - score(b.address)
  })
}

let qrSvg = null
try {
  const qrLib = await import('./lib/qrcode.js')
  const qrcode = qrLib.default || qrLib
  const make = typeof qrcode === 'function' ? qrcode : qrcode.qrcode
  qrSvg = (text) => {
    const q = make(0, 'M')
    q.addData(text)
    q.make()
    return q.createSvgTag({ cellSize: 6, margin: 2 })
  }
} catch { /* بدون QR لو الملف غير موجود */ }

server.on('listening', () => {
  const P = activePort
  const addrs = lanAddresses()
  const primary = addrs[0]
  const lanUrl = primary ? `http://${primary.address}:${P}` : null

  const lines = [
    '',
    `${C.green}${C.bold}  ╔══════════════════════════════════════════════════════╗${C.reset}`,
    `${C.green}${C.bold}  ║        استشارة — السيرفر المحلي يعمل الآن           ║${C.reset}`,
    `${C.green}${C.bold}  ╚══════════════════════════════════════════════════════╝${C.reset}`,
    '',
    `  ${C.dim}على هذا الحاسوب (انسخ الرابط كما هو مع رقم المنفذ):${C.reset}`,
    `  ${C.cyan}${C.bold}http://localhost:${P}${C.reset}`,
    `  ${C.cyan}${C.bold}http://127.0.0.1:${P}${C.reset}`,
    '',
  ]

  if (P !== PORT) {
    lines.push(
      `  ${C.gold}تنبيه: المنفذ ${PORT} كان مشغولاً، فعملت على ${P}.${C.reset}`,
      `  ${C.dim}استعمل :${P} في كل الروابط ولا تنسَ رقم المنفذ.${C.reset}`,
      '',
    )
  }

  if (lanUrl) {
    lines.push(
      `  ${C.gold}${C.bold}من الهاتفين على نفس الواي فاي:${C.reset}`,
      `  ${C.gold}${C.bold}${lanUrl}${C.reset}`,
      '',
    )
    if (addrs.length > 1) {
      lines.push(`  ${C.dim}عناوين أخرى على هذا الجهاز:${C.reset}`)
      addrs.slice(1).forEach((a) => lines.push(`  ${C.dim}http://${a.address}:${P}   (${a.name})${C.reset}`))
      lines.push('')
    }
  } else {
    lines.push(
      `  ${C.red}${C.bold}⚠ لم أجد شبكة واي فاي فعّالة على هذا الجهاز.${C.reset}`,
      `  ${C.dim}وصّل الحاسوب بالراوتر عبر الكابل أو الواي فاي ثم أعد التشغيل.${C.reset}`,
      `  ${C.dim}الحاسوب نفسه يعمل الآن على localhost.${C.reset}`,
      '',
    )
  }

  lines.push(
    `  ${C.dim}قاعدة البيانات تُحفظ في:${C.reset} data/istishara.db`,
    `  ${C.dim}لإيقاف السيرفر: Ctrl + C${C.reset}`,
    '',
  )

  console.log(lines.join('\n'))
  lastLanUrl = lanUrl
  lastPort = P

  writeQr()
})

/* نحفظ آخر عنوان ومنفذ لاستخدامهما في QR */
let lastLanUrl = null
let lastPort = PORT

/* يكتب data/qr.html برمز QR للعنوان المحلي + عنوان localhost */
function writeQr() {
  if (!qrSvg) return
  try {
    const target = lastLanUrl || `http://localhost:${lastPort}`
    const svg = qrSvg(target)
    const outFile = path.join(DATA, 'qr.html')
    fs.writeFileSync(outFile, `<!doctype html><meta charset="utf-8">
<title>افتح هذا الرابط على الهاتف</title>
<body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#0f4d3a;font-family:system-ui">
<div style="background:#fff;padding:24px;border-radius:20px;text-align:center;max-width:420px">
<div style="font-size:20px;font-weight:800;color:#0f4d3a;margin-bottom:6px">استشارة</div>
<div style="font-size:13px;color:#666;margin-bottom:14px">امسح الرمز بالهاتف أو اكتب الرابط</div>
<div style="display:inline-block">${svg}</div>
<div style="font-size:15px;font-weight:700;margin-top:12px;direction:ltr;color:#0f4d3a">${target}</div>
</div></body>`)
    console.log(`  ${C.dim}رمز QR محفوظ في:${C.reset} data/qr.html ${C.dim}(افتحه بالمتصفح لمسحه بالهاتف)${C.reset}`)
    console.log('')
  } catch { /* تجاهل */ }
}

/* ابدأ التشغيل (مع بدائل تلقائية للمنفذ) */
tryListen(PORT)

/* إيقاف نظيف يحفظ قاعدة البيانات */
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    console.log(`\n${C.gold}جارٍ الإيقاف…${C.reset}`)
    try { sqlite.close() } catch { /* */ }
    server.close(() => process.exit(0))
    setTimeout(() => process.exit(0), 1500)
  })
}
