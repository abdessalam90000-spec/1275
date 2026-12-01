/* ==========================================================
   النواة — الحالة، النداءات، الموجّه، الإشعارات، الهيكل العام
   ========================================================== */

export const state = {
  user: null,
  settings: {},
  categories: [],
  team: [],
  notifications: { unread: 0, items: [] },
  route: '/',
  params: {},
  query: {},
  online: navigator.onLine,
}

/* ------------------------------ التخزين المحلي ------------------------------ */

export const LS = {
  get(k, d = null) {
    try { const v = localStorage.getItem('dz_' + k); return v ? JSON.parse(v) : d } catch { return d }
  },
  set(k, v) { try { localStorage.setItem('dz_' + k, JSON.stringify(v)) } catch { /* ignore */ } },
  del(k) { try { localStorage.removeItem('dz_' + k) } catch { /* ignore */ } },
}

/* ------------------------------ النداءات ------------------------------ */

export class ApiError extends Error {
  constructor(message, status, data) { super(message); this.status = status; this.data = data }
}

export async function api(path, options = {}) {
  const opts = { credentials: 'include', headers: {}, ...options }
  if (opts.body && typeof opts.body !== 'string') {
    opts.headers['content-type'] = 'application/json'
    opts.body = JSON.stringify(opts.body)
  }
  opts.headers.accept = 'application/json'
  let res
  try {
    res = await fetch('/api' + path, opts)
  } catch {
    throw new ApiError('تعذر الاتصال بالخادم. تحقق من الشبكة.', 0)
  }
  if (res.status === 204) return { ok: true }
  let data = null
  try { data = await res.json() } catch { data = null }
  if (!res.ok) throw new ApiError((data && data.error) || 'خطأ ' + res.status, res.status, data)
  return data
}

export const get = (p) => api(p)
export const post = (p, body) => api(p, { method: 'POST', body })
export const put = (p, body) => api(p, { method: 'PUT', body })
export const del = (p) => api(p, { method: 'DELETE' })

/* ------------------------------ أدوات ------------------------------ */

export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

export const CURRENCY = () => state.settings?.currency_symbol || 'د.ج'

export function money(n) {
  return new Intl.NumberFormat('fr-DZ', { maximumFractionDigits: 0 }).format(Number(n) || 0)
}

export const price = (n) => `${money(n)} ${CURRENCY()}`

export function formatDate(v, withTime = false) {
  if (!v) return '—'
  const iso = String(v).includes('T') ? String(v) : String(v).replace(' ', 'T') + 'Z'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return String(v)
  const months = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
  const base = `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`
  if (!withTime) return base
  return `${base} — ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
}

export function timeAgo(v) {
  if (!v) return ''
  const iso = String(v).includes('T') ? String(v) : String(v).replace(' ', 'T') + 'Z'
  const diff = Date.now() - new Date(iso).getTime()
  if (isNaN(diff)) return ''
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'الآن'
  if (m < 60) return `قبل ${m} د`
  const h = Math.floor(m / 60)
  if (h < 24) return `قبل ${h} س`
  const d = Math.floor(h / 24)
  if (d === 1) return 'أمس'
  if (d < 30) return `قبل ${d} ي`
  return formatDate(v)
}

export function initials(name) {
  const parts = String(name || '؟').trim().split(/\s+/)
  return (parts[0]?.[0] || '؟') + (parts[1]?.[0] || '')
}

/* ------------------------------ الحالات والأدوار ------------------------------ */

export const CONS_STATUS = {
  new: ['badge-blue', 'جديدة'],
  open: ['badge-amber', 'قيد المعالجة'],
  review: ['badge-gold', 'بانتظار مراجعة المدير'],
  answered: ['badge-amber', 'تم الرد — بانتظار الدفع'],
  paid: ['badge-green', 'مدفوعة — متاحة للمستشارين'],
  assigned: ['badge-blue', 'موكّلة لمستشار'],
  closed: ['badge-gray', 'مغلقة'],
  archived: ['badge-gray', 'مؤرشفة'],
  cancelled: ['badge-red', 'ملغاة'],
}

export const PAY_STATUS = {
  unpaid: ['badge-red', 'غير مدفوعة'],
  pending: ['badge-amber', 'بانتظار التأكيد'],
  paid: ['badge-green', 'مدفوعة'],
  waived: ['badge-gray', 'معفاة'],
  refunded: ['badge-gray', 'مسترجعة'],
}

export const statusBadge = (s) => {
  const [cls, label] = CONS_STATUS[s] || ['badge-gray', s]
  return `<span class="badge ${cls}">${escapeHtml(label)}</span>`
}

export const payBadge = (s) => {
  const [cls, label] = PAY_STATUS[s] || ['badge-gray', s || '—']
  return `<span class="badge ${cls}">${escapeHtml(label)}</span>`
}

export const ROLE_LABELS = { admin: 'المدير', advisor: 'مستشار', expert: 'خبير', client: 'زبون' }
export const ROLE_ICONS = { admin: 'fa-user-shield', advisor: 'fa-user-tie', expert: 'fa-microscope', client: 'fa-user' }
export const roleLabel = (r) => ROLE_LABELS[r] || 'زبون'
export const roleIcon = (r) => ROLE_ICONS[r] || 'fa-user'

export const isStaffUser = (u = state.user) => !!u && ['admin', 'advisor', 'expert'].includes(u.role)
export const isAdminUser = (u = state.user) => !!u && u.role === 'admin'
export const isAdvisorUser = (u = state.user) => !!u && ['advisor', 'expert'].includes(u.role)

/* ------------------------------ التوست ------------------------------ */

export function toast(message, type = 'info', ms = 3600) {
  const wrap = document.getElementById('toast-wrap')
  if (!wrap) return
  const icons = { success: 'fa-circle-check', error: 'fa-circle-exclamation', warn: 'fa-triangle-exclamation', info: 'fa-circle-info' }
  const el = document.createElement('div')
  el.className = 'toast ' + type
  el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span></span>`
  el.querySelector('span').textContent = message
  wrap.appendChild(el)
  setTimeout(() => {
    el.style.transition = 'opacity .25s, transform .25s'
    el.style.opacity = '0'
    el.style.transform = 'translateY(8px)'
    setTimeout(() => el.remove(), 260)
  }, ms)
}

/* ------------------------------ المودالات ------------------------------ */

export function modal({ title, body, footer = '', onMount, wide = false }) {
  const root = document.getElementById('modal-root')
  const backdrop = document.createElement('div')
  backdrop.className = 'modal-backdrop'
  backdrop.innerHTML = `
    <div class="modal" ${wide ? 'style="max-width:780px"' : ''}>
      <div class="modal-head"><h3></h3><button class="icon-btn" data-close aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="modal-body"></div>
      ${footer ? '<div class="modal-foot"></div>' : ''}
    </div>`
  backdrop.querySelector('h3').textContent = title || ''
  const bodyEl = backdrop.querySelector('.modal-body')
  if (typeof body === 'string') bodyEl.innerHTML = body
  else if (body) bodyEl.appendChild(body)
  if (footer) {
    const f = backdrop.querySelector('.modal-foot')
    if (typeof footer === 'string') f.innerHTML = footer
    else f.appendChild(footer)
  }
  const close = () => { backdrop.style.opacity = '0'; setTimeout(() => backdrop.remove(), 180) }
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close() })
  backdrop.querySelector('[data-close]').addEventListener('click', close)
  root.appendChild(backdrop)
  if (onMount) onMount(backdrop, close)
  return { el: backdrop, close }
}

export function confirmBox(message, { title = 'تأكيد', confirmText = 'تأكيد', danger = false } = {}) {
  return new Promise((resolve) => {
    modal({
      title,
      body: `<p style="font-size:14px;line-height:1.9">${escapeHtml(message)}</p>`,
      footer: `<button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-ok>${escapeHtml(confirmText)}</button>
               <button class="btn btn-ghost" data-no>إلغاء</button>`,
      onMount(root, closeFn) {
        root.querySelector('[data-ok]').addEventListener('click', () => { closeFn(); resolve(true) })
        root.querySelector('[data-no]').addEventListener('click', () => { closeFn(); resolve(false) })
      },
    })
  })
}

/* ------------------------------ الموجّه ------------------------------ */

const routes = []
export function route(pattern, handler) { routes.push({ pattern, handler }) }

export function navigate(path, { replace = false } = {}) {
  if (replace) history.replaceState(null, '', '/#' + path)
  else history.pushState(null, '', '/#' + path)
  render()
}

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/'
  const [pathPart, queryPart] = raw.split('?')
  const query = Object.fromEntries(new URLSearchParams(queryPart || ''))
  return { path: pathPart || '/', query }
}

function matchRoute(path) {
  for (const r of routes) {
    const keys = []
    const rx = new RegExp('^' + r.pattern.replace(/:[^/]+/g, (m) => { keys.push(m.slice(1)); return '([^/]+)' }) + '$')
    const m = path.match(rx)
    if (m) {
      const params = {}
      keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]) })
      return { handler: r.handler, params }
    }
  }
  return null
}

let renderSeq = 0
let pendingAfter = null

export async function render() {
  const { path, query } = parseHash()
  state.query = query
  const matched = matchRoute(path)
  const root = document.getElementById('app-root')
  if (!root) return

  const seq = ++renderSeq
  state.route = path
  state.params = matched?.params || {}

  if (typeof window.__cleanupView === 'function') {
    try { window.__cleanupView() } catch { /* ignore */ }
    window.__cleanupView = null
  }

  if (!matched) {
    root.innerHTML = layout(`
      <div class="page"><div class="empty">
        <i class="fa-solid fa-compass"></i><strong>الصفحة غير موجودة</strong>
        <p>الرابط الذي طلبته غير متوفر.</p>
        <a class="btn btn-primary" href="#/">العودة للرئيسية</a>
      </div></div>`, { hideChrome: true })
    return
  }

  pendingAfter = null
  let out
  try {
    out = await matched.handler({ params: matched.params, query })
  } catch (e) {
    out = `<div class="page"><div class="alert alert-danger"><i class="fa-solid fa-triangle-exclamation"></i>
      <div><strong>تعذر تحميل الصفحة</strong><br>${escapeHtml(e.message || 'خطأ غير متوقع')}</div></div>
      <button class="btn btn-primary" onclick="location.reload()">إعادة المحاولة</button></div>`
  }
  if (seq !== renderSeq) return

  if (typeof out === 'string') {
    root.innerHTML = out
    document.getElementById('splash')?.classList.add('hide')
    window.scrollTo({ top: 0, behavior: 'instant' })
  } else if (out && out.html) {
    root.innerHTML = out.html
    document.getElementById('splash')?.classList.add('hide')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const afterFn = (out && typeof out === 'object' && typeof out.after === 'function') ? out.after : pendingAfter
  pendingAfter = null
  if (typeof afterFn === 'function') {
    try { afterFn() } catch (err) { console.error('after()', err) }
  }

  updateChrome()
}

/* ------------------------------ الهيكل العام ------------------------------ */

const CLIENT_NAV = [
  { href: '#/', icon: 'fa-house', label: 'الرئيسية', match: ['/'] },
  { href: '#/consultations', icon: 'fa-folder-open', label: 'ملفاتي', match: ['/consultations', '/c/'] },
  { href: '#/new', icon: 'fa-plus-circle', label: 'استشارة', match: ['/new'] },
  { href: '#/laws', icon: 'fa-book-open', label: 'القوانين', match: ['/laws', '/law/'] },
  { href: '#/notifications', icon: 'fa-bell', label: 'تنبيهات', match: ['/notifications'] },
]

const STAFF_NAV = [
  { href: '#/', icon: 'fa-house', label: 'الرئيسية', match: ['/'] },
  { href: '#/consultations', icon: 'fa-folder-open', label: 'الاستشارات', match: ['/consultations', '/c/'] },
  { href: '#/archive', icon: 'fa-box-archive', label: 'الأرشيف', match: ['/archive'] },
  { href: '#/laws', icon: 'fa-book-open', label: 'القوانين', match: ['/laws', '/law/'] },
  { href: '#/notifications', icon: 'fa-bell', label: 'تنبيهات', match: ['/notifications'] },
]

const ADMIN_NAV = [
  { href: '#/admin', icon: 'fa-chart-pie', label: 'القيادة' },
  { href: '#/admin/consultations', icon: 'fa-briefcase', label: 'الاستشارات' },
  { href: '#/admin/users', icon: 'fa-users', label: 'الحسابات' },
  { href: '#/admin/laws', icon: 'fa-book', label: 'مكتبة القوانين' },
  { href: '#/admin/petitions', icon: 'fa-file-signature', label: 'العرائض' },
  { href: '#/admin/payments', icon: 'fa-credit-card', label: 'المدفوعات' },
  { href: '#/admin/receipts', icon: 'fa-receipt', label: 'الوصولات' },
  { href: '#/admin/settings', icon: 'fa-gear', label: 'الإعدادات' },
  { href: '#/admin/audit', icon: 'fa-clock-rotate-left', label: 'سجل العمليات' },
]

export function layout(content, { hideChrome = false, after = null } = {}) {
  if (typeof after === 'function') pendingAfter = after
  if (hideChrome) return `<div class="app-shell"><main class="main-area" style="margin:0;padding:0">${content}</main></div>`

  const inAdmin = state.route.startsWith('/admin')
  const staff = isStaffUser()
  const items = inAdmin ? ADMIN_NAV.slice(0, 5) : (staff ? STAFF_NAV : CLIENT_NAV)

  const sideLinks = inAdmin
    ? ADMIN_NAV.map((l) => ({ ...l, match: [l.href.replace('#', '')] }))
    : [
        ...(staff ? STAFF_NAV : CLIENT_NAV),
        { divider: 'المكتب' },
        { href: '#/petitions', icon: 'fa-file-signature', label: 'العرائض', match: ['/petitions'] },
        { href: '#/receipts', icon: 'fa-receipt', label: 'وصولات الحقوق', match: ['/receipts', '/receipt/'] },
        { href: '#/directory', icon: 'fa-users-rectangle', label: 'فريق المكتب', match: ['/directory'] },
        { href: '#/verify', icon: 'fa-shield-check', label: 'التحقق من وصل', match: ['/verify'] },
        { href: '#/profile', icon: 'fa-user-gear', label: 'حسابي', match: ['/profile'] },
        ...(staff ? [{ divider: 'الإدارة' }, { href: '#/admin', icon: 'fa-shield-halved', label: 'لوحة الإدارة', match: ['/admin'] }] : []),
      ]

  const pillFor = (href) => (href === '#/notifications' ? state.notifications.unread || 0 : 0)

  return `<div class="app-shell">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-seal"><i class="fa-solid fa-scale-balanced"></i></div>
        <div><strong>${escapeHtml(state.settings.office_short || 'استشارة الجزائر')}</strong>
        <span>${escapeHtml(state.settings.office_city || 'الجزائر')}</span></div>
      </div>
      <div style="overflow-y:auto;flex:1">
        ${sideLinks.map((l) => l.divider
          ? `<div class="nav-group"><div class="nav-group-title">${escapeHtml(l.divider)}</div></div>`
          : `<a class="side-link ${isActive(l.match) ? 'active' : ''}" href="${l.href}">
               <i class="fa-solid ${l.icon}"></i><span>${escapeHtml(l.label)}</span>
               ${pillFor(l.href) ? `<span class="pill">${pillFor(l.href)}</span>` : ''}
             </a>`).join('')}
      </div>
      <div class="sidebar-foot">
        ${state.user ? `<div class="sidebar-user">
          <div class="avatar">${escapeHtml(initials(state.user.name))}</div>
          <div style="min-width:0"><strong>${escapeHtml(state.user.name)}</strong><span>${roleLabel(state.user.role)}</span></div>
        </div>
        <button class="btn btn-ghost btn-block btn-sm" data-logout><i class="fa-solid fa-arrow-right-from-bracket"></i> خروج</button>`
      : `<a class="btn btn-gold btn-block btn-sm" href="#/login">تسجيل الدخول</a>`}
      </div>
    </aside>

    <header class="topbar">
      <div class="topbar-brand">
        <a class="brand-seal" href="#/" style="text-decoration:none"><i class="fa-solid fa-scale-balanced"></i></a>
        <div class="brand-text">
          <strong>${escapeHtml(inAdmin ? 'لوحة الإدارة' : (state.settings.office_short || 'استشارة الجزائر'))}</strong>
          <span>${escapeHtml(inAdmin ? 'إدارة المكتب' : (state.settings.office_tagline || 'استشارات قانونية'))}</span>
        </div>
      </div>
      <div class="topbar-spacer"></div>
      ${state.online ? '' : '<span class="badge badge-amber" title="وضع بدون اتصال"><i class="fa-solid fa-plug-circle-xmark"></i> دون اتصال</span>'}
      <a class="icon-btn" href="tel:${escapeHtml(state.settings.office_phone || '')}" aria-label="اتصل بالمكتب" title="${escapeHtml(state.settings.office_phone || '')}">
        <i class="fa-solid fa-phone"></i>
      </a>
      <a class="icon-btn" href="#/notifications" aria-label="التنبيهات" id="bell-btn">
        <i class="fa-regular fa-bell"></i>
        ${state.notifications.unread ? `<span class="dot">${state.notifications.unread > 9 ? '9+' : state.notifications.unread}</span>` : ''}
      </a>
      ${state.user ? `<a class="icon-btn" href="#/profile" aria-label="حسابي"><i class="fa-regular fa-user"></i></a>` : `<a class="icon-btn" href="#/login" aria-label="دخول"><i class="fa-solid fa-arrow-right-to-bracket"></i></a>`}
    </header>

    <main class="main-area">${content}</main>

    <nav class="bottom-nav">
      ${items.map((n) => `<a class="nav-item ${isActive(n.match || [n.href.replace('#', '')]) ? 'active' : ''}" href="${n.href}">
        <i class="fa-solid ${n.icon}"></i><span>${escapeHtml(n.label)}</span>
        ${pillFor(n.href) ? `<span class="dot">${pillFor(n.href) > 9 ? '9+' : pillFor(n.href)}</span>` : ''}
      </a>`).join('')}
    </nav>
  </div>`
}

function isActive(matches) {
  if (!matches) return false
  return matches.some((m) => (m === '/' ? state.route === '/' : state.route === m || state.route.startsWith(m)))
}

function updateChrome() {
  document.querySelectorAll('[data-logout]').forEach((b) => {
    if (b.__bound) return
    b.__bound = true
    b.addEventListener('click', async () => {
      await post('/auth/logout').catch(() => {})
      state.user = null
      toast('تم تسجيل الخروج', 'success')
      navigate('/')
    })
  })
}

/* ------------------------------ الإقلاع ------------------------------ */

export async function loadContext() {
  try {
    const me = await get('/auth/me')
    state.user = me.user || null
  } catch { state.user = null }
  try {
    const s = await get('/settings')
    state.settings = s.settings || {}
    state.categories = s.categories || []
    state.team = s.team || []
    LS.set('categories', state.categories)
    LS.set('settings', state.settings)
  } catch {
    state.categories = LS.get('categories', [])
    state.settings = LS.get('settings', {})
  }
  if (state.user) {
    try {
      const n = await get('/notifications')
      state.notifications = { unread: n.unread, items: n.notifications }
      LS.set('notif_count', n.unread)
    } catch { /* ignore */ }
  }
}

/* ------------------------------ التنبيهات ------------------------------ */

let lastNotifId = 0

export async function refreshNotifications({ quiet = false, announce = true } = {}) {
  if (!state.user) return
  try {
    const n = await get('/notifications')
    const items = n.notifications || []
    const prevCount = state.notifications.unread || 0
    state.notifications = { unread: n.unread, items }

    const newest = items[0]
    if (newest && Number(newest.id) > lastNotifId) {
      const isNew = lastNotifId > 0 && !newest.read
      lastNotifId = Number(newest.id)
      if (isNew && announce) {
        toast(`🔔 ${newest.title}`, 'info', 6000)
        buzz([12, 60, 12])
        if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') {
          try {
            const notif = new Notification(newest.title, { body: newest.body || '', icon: '/static/icons/icon-192.png', tag: 'istishara-' + newest.id })
            notif.onclick = () => {
              window.focus()
              if (newest.link) navigate(String(newest.link).replace('#', ''))
            }
          } catch { /* ignore */ }
        }
        if (state.route === '/notifications') render()
      }
    } else if (items[0]) {
      lastNotifId = Math.max(lastNotifId, Number(items[0].id))
    }

    paintBadges()
    if (!quiet && n.unread > prevCount && state.route.startsWith('/c/')) {
      // تحديث صفحة المحادثة لتعكس الرسالة الجديدة
      const ev = new CustomEvent('istishara:new-notification', { detail: newest })
      window.dispatchEvent(ev)
    }
  } catch { /* ignore */ }
}

function paintBadges() {
  const count = state.notifications.unread || 0
  const h = window.location.hash || '#/'
  const isNotif = h.startsWith('#/notifications')
  document.querySelectorAll('.topbar .icon-btn .dot, .bottom-nav .dot, .sidebar .pill').forEach((d) => d.remove())
  if (!count || isNotif) return
  const bell = document.getElementById('bell-btn')
  if (bell) {
    const s = document.createElement('span')
    s.className = 'dot'
    s.textContent = count > 9 ? '9+' : String(count)
    bell.appendChild(s)
  }
  document.querySelectorAll('.bottom-nav .nav-item').forEach((a) => {
    if (a.getAttribute('href') === '#/notifications') {
      const s = document.createElement('span')
      s.className = 'dot'
      s.textContent = count > 9 ? '9+' : String(count)
      a.appendChild(s)
    }
  })
  document.querySelectorAll('.sidebar .side-link').forEach((a) => {
    if (a.getAttribute('href') === '#/notifications') {
      const s = document.createElement('span')
      s.className = 'pill'
      s.textContent = String(count)
      a.appendChild(s)
    }
  })
}

export function buzz(pattern = [10]) {
  try { if (navigator.vibrate) navigator.vibrate(pattern) } catch { /* ignore */ }
}

export async function askNotificationPermission() {
  try {
    if (!('Notification' in window)) return 'unsupported'
    if (Notification.permission === 'granted') return 'granted'
    return await Notification.requestPermission()
  } catch { return 'error' }
}

export function mountNav() {
  window.addEventListener('hashchange', () => render())
  window.addEventListener('online', () => { state.online = true; toast('تم استعادة الاتصال', 'success'); render() })
  window.addEventListener('offline', () => { state.online = false; toast('انقطع الاتصال — التطبيق في وضع القراءة', 'warn') })
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]')
    if (!a) return
    e.preventDefault()
    navigate(a.getAttribute('href').slice(1))
  })
}
