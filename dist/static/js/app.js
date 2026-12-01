/* ==========================================================
   استشارة الجزائر — نقطة الدخول
   ========================================================== */
import {
  state, route, render, loadContext, mountNav, toast, LS,
  post, get, refreshNotifications, askNotificationPermission, navigate,
} from './core.js'
import { landing, login, register } from './pages/auth.js'
import { homePage, newConsultation, consultations, consultationDetail, archivePage } from './pages/citizen.js'
import { chatPage, messagesPage } from './pages/chat.js'
import {
  lawsPage, lawDetail, petitionsPage, receiptsPage, receiptView, verifyPage,
  notificationsPage, profilePage, directoryPage, termsPage,
} from './pages/content.js'
import {
  adminHome, adminConsultations, adminUsers, adminLaws, adminPetitions,
  adminPayments, adminReceipts, adminSettings, adminAudit,
} from './pages/admin.js'

/* ------------------------------ المسارات ------------------------------ */

route('/', () => (state.user ? homePage() : landing()))
route('/login', () => (state.user ? navigate('/') : login()))
route('/register', () => (state.user ? navigate('/') : register()))

route('/new', newConsultation)
route('/consultations', consultations)
route('/archive', archivePage)
route('/c/:id', consultationDetail)
route('/chat/:id', chatPage)
route('/messages', messagesPage)

route('/laws', lawsPage)
route('/law/:id', lawDetail)
route('/petitions', petitionsPage)
route('/directory', directoryPage)
route('/terms', termsPage)

route('/receipts', receiptsPage)
route('/receipt/:key', (ctx) => receiptView({ params: { mode: 'byId', key: ctx.params.key } }))
route('/receipt/cons/:key', (ctx) => receiptView({ params: { mode: 'cons', key: ctx.params.key } }))

route('/verify', (ctx) => verifyPage({ params: {} }))
route('/verify/:code', verifyPage)
route('/notifications', notificationsPage)
route('/profile', profilePage)

/* الإدارة */
route('/admin', adminHome)
route('/admin/consultations', adminConsultations)
route('/admin/users', adminUsers)
route('/admin/laws', adminLaws)
route('/admin/petitions', adminPetitions)
route('/admin/payments', adminPayments)
route('/admin/receipts', adminReceipts)
route('/admin/settings', adminSettings)
route('/admin/audit', adminAudit)

/* ------------------------------ الإقلاع ------------------------------ */

async function boot() {
  mountNav()

  state.settings = LS.get('settings', {})
  state.categories = LS.get('categories', [])

  if (!navigator.onLine) toast('أنت دون اتصال — تُعرض البيانات المخزنة محلياً', 'warn', 4200)

  await loadContext()
  await render()

  document.getElementById('splash')?.classList.add('hide')
  setTimeout(() => document.getElementById('splash')?.remove(), 1200)

  // نبض التنبيهات
  let tick = 0
  setInterval(async () => {
    if (!state.user || !navigator.onLine) return
    tick++
    await refreshNotifications()
    if (tick % 3 === 0) post('/presence', {}).catch(() => {})
  }, 12000)

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.user && navigator.onLine) {
      get('/auth/me').then((r) => { if (r.user) state.user = r.user }).catch(() => {})
      refreshNotifications({ quiet: true })
    }
  })

  // طلب إذن التنبيهات مرة واحدة بعد أول تفاعل
  if (state.user && 'Notification' in window && Notification.permission === 'default') {
    const ask = () => {
      askNotificationPermission()
      document.removeEventListener('click', ask)
    }
    document.addEventListener('click', ask, { once: true })
  }
}

boot()

/* ------------------------------ PWA ------------------------------ */

let deferredPrompt = null
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferredPrompt = e
  window.__installReady = true
  document.querySelectorAll('[data-install]').forEach((b) => { b.style.display = 'inline-flex' })
})
window.installApp = async () => {
  if (!deferredPrompt) {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    toast(isIOS
      ? 'على iPhone: اضغط «مشاركة» ثم «إضافة إلى الشاشة الرئيسية»'
      : 'افتح قائمة المتصفح واختر «تثبيت التطبيق»', 'info', 5000)
    return
  }
  deferredPrompt.prompt()
  const choice = await deferredPrompt.userChoice
  if (choice.outcome === 'accepted') toast('تم تثبيت التطبيق', 'success')
  deferredPrompt = null
  window.__installReady = false
}
window.addEventListener('appinstalled', () => {
  toast('تم تثبيت التطبيق بنجاح', 'success')
  deferredPrompt = null
})

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' })
      .then((reg) => {
        reg.addEventListener('updatefound', () => {
          const w = reg.installing
          if (!w) return
          w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) {
              toast('تحديث جديد متوفر — أعد فتح التطبيق', 'info', 5000)
            }
          })
        })
      })
      .catch(() => { /* ignore */ })
  })
}
