/* ==========================================================
   عناصر واجهة مشتركة
   ========================================================== */
import { escapeHtml, state, price, toast } from './core.js'

export function pageHeader(title, subtitle, actions = '') {
  return `<div class="flex between items-center wrap gap-2 mb-2">
    <div>
      <h2 style="font-size:19px">${escapeHtml(title)}</h2>
      ${subtitle ? `<p class="small muted">${escapeHtml(subtitle)}</p>` : ''}
    </div>
    ${actions ? `<div class="flex gap-1 wrap">${actions}</div>` : ''}
  </div>`
}

export function emptyState(icon, title, text, cta = '') {
  return `<div class="empty">
    <i class="fa-solid ${icon}"></i>
    <strong>${escapeHtml(title)}</strong>
    <p>${escapeHtml(text)}</p>
    ${cta}
  </div>`
}

export function loadingCard(text = 'جارٍ التحميل…') {
  return `<div class="card"><div class="card-body center muted small" style="padding:38px">
    <i class="fa-solid fa-circle-notch fa-spin" style="font-size:22px;color:var(--green-500);display:block;margin-bottom:10px"></i>
    ${escapeHtml(text)}</div></div>`
}

export function errorCard(message, retry = true) {
  return `<div class="alert alert-danger"><i class="fa-solid fa-triangle-exclamation"></i>
    <div><strong>تعذر إتمام العملية</strong><br>${escapeHtml(message)}
    ${retry ? '<br><button class="btn btn-ghost btn-sm mt-1" onclick="location.reload()">إعادة المحاولة</button>' : ''}</div></div>`
}

export function settingValue(key, fallback = '') {
  return state.settings?.[key] || fallback
}

export function feeFor(category) {
  return price(category.fee)
}

export function copyText(text) {
  const finish = (ok) => toast(ok ? 'تم النسخ إلى الحافظة' : 'تعذر النسخ — حدّد النص يدوياً', ok ? 'success' : 'warn')
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => finish(true)).catch(() => fallbackCopy(text, finish))
  } else {
    fallbackCopy(text, finish)
  }
}

function fallbackCopy(text, finish) {
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    finish(ok)
  } catch { finish(false) }
}

export function guardUser(redirect = '/login') {
  if (!state.user) {
    return `<div class="page">
      <div class="card"><div class="card-body center" style="padding:44px 22px">
        <div class="brand-seal" style="margin:0 auto 14px;width:56px;height:56px;font-size:24px"><i class="fa-solid fa-lock"></i></div>
        <h3 style="margin-bottom:6px">يجب تسجيل الدخول</h3>
        <p class="small muted mb-3">هذه الصفحة متاحة للحسابات المسجلة فقط.</p>
        <div class="flex gap-1" style="justify-content:center">
          <a class="btn btn-primary" href="#${redirect}">تسجيل الدخول</a>
          <a class="btn btn-ghost" href="#/register">حساب جديد</a>
        </div>
      </div></div></div>`
  }
  return null
}

export function guardStaff() {
  if (!state.user) return guardUser()
  if (!['admin', 'advisor', 'expert'].includes(state.user.role)) {
    return `<div class="page">${errorCard('هذه الصفحة مخصصة لفريق المكتب فقط.', false)}
      <a class="btn btn-primary" href="#/">العودة للرئيسية</a></div>`
  }
  return null
}

export function guardAdmin() {
  if (!state.user) return guardUser()
  if (state.user.role !== 'admin') {
    return `<div class="page">${errorCard('هذه الصفحة مخصصة للمدير فقط.', false)}
      <a class="btn btn-primary" href="#/">العودة للرئيسية</a></div>`
  }
  return null
}

export function fmtSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return bytes + ' بايت'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' كب'
  return (bytes / 1024 / 1024).toFixed(1) + ' مب'
}

/** شريط "اتصال" الهاتف في أعلى الصفحات */
export function contactBar(phoneOverride = '') {
  const s = state.settings || {}
  const phone = phoneOverride || s.office_phone || ''
  if (!phone) return ''
  const wa = String(s.office_whatsapp || '').replace(/[^0-9]/g, '')
  return `<div class="contact-strip">
    <a href="tel:${escapeHtml(phone)}" class="contact-strip-main">
      <i class="fa-solid fa-phone-volume"></i>
      <span>${escapeHtml(phone)}</span>
      <small>هاتف الشركة</small>
    </a>
    ${wa ? `<a class="contact-strip-wa" href="https://wa.me/${wa}" target="_blank" rel="noopener" aria-label="واتساب">
      <i class="fa-brands fa-whatsapp"></i></a>` : ''}
    <a class="contact-strip-mail" href="mailto:${escapeHtml(s.office_email || '')}" aria-label="بريد">
      <i class="fa-solid fa-envelope"></i></a>
  </div>`
}
