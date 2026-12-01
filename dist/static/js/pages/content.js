/* ==========================================================
   المحتوى: مكتبة القوانين، العرائض، الوصولات، التنبيهات، حسابي، الدليل
   ========================================================== */
import {
  state, layout, get, post, put, del, navigate, toast, escapeHtml, price,
  formatDate, timeAgo, modal, confirmBox, isStaffUser, isAdminUser,
  roleLabel, askNotificationPermission, refreshNotifications,
} from '../core.js'
import { pageHeader, emptyState, errorCard, guardUser, copyText, contactBar } from '../ui.js'

/* ============================ القوانين ============================ */

const LAW_GROUPS = {
  penal: 'القضاء الجزائي',
  consumer: 'حماية المستهلك وقمع الغش',
  civil: 'القانون المدني',
  'real-estate': 'العقاري',
  family: 'شؤون الأسرة',
  commercial: 'القانون التجاري',
  labor: 'قانون العمل',
  administrative: 'القضاء الإداري',
}

export async function lawsPage({ query }) {
  const q = query?.q || ''
  const cat = query?.category || 'all'
  let laws = []
  try {
    const res = await get(`/laws?q=${encodeURIComponent(q)}&category=${encodeURIComponent(cat)}`)
    laws = res.laws
  } catch (e) {
    return layout(`<div class="page">${errorCard(e.message)}</div>`)
  }

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('مكتبة القوانين الجزائرية', `${laws.length} مادة — منها قانون الإجراءات الجزائية وحماية المستهلك وقمع الغش`)}
    <form id="law-search" class="card"><div class="card-body">
      <div class="flex gap-1 wrap">
        <input class="input" name="q" value="${escapeHtml(q)}" placeholder="ابحث: الإجراءات الجزائية، الغش، الشيك، النفقة…">
        <button class="btn btn-primary" type="submit"><i class="fa-solid fa-magnifying-glass"></i> بحث</button>
      </div>
      <div class="chips-scroll mt-2">
        <a class="chip ${cat === 'all' ? 'active' : ''}" href="#/laws">الكل</a>
        ${Object.entries(LAW_GROUPS).map(([k, v]) =>
          `<a class="chip ${cat === k ? 'active' : ''}" href="#/laws?category=${k}">${escapeHtml(v)}</a>`).join('')}
      </div>
    </div></form>

    <div class="card"><div class="card-body flush">
      ${laws.length ? laws.map((l) => `<a class="law-item" href="#/law/${l.id}">
        <div class="flex between items-center gap-1">
          <strong>${escapeHtml(l.title)}</strong>
          ${l.verified ? '<span class="badge badge-green tiny">موثّقة</span>' : '<span class="badge badge-amber tiny">مراجعة</span>'}
        </div>
        <div class="law-ref">${escapeHtml(l.reference || '')}</div>
        <p class="small muted" style="line-height:1.8">${escapeHtml(String(l.summary || '').slice(0, 170))}</p>
        ${l.tags ? `<div class="flex gap-1 wrap" style="margin-top:6px">${String(l.tags).split(',').filter(Boolean).slice(0, 4).map((t) => `<span class="chip" style="padding:2px 8px;font-size:10.5px">${escapeHtml(t.trim())}</span>`).join('')}</div>` : ''}
      </a>`).join('') : emptyState('fa-book', 'لا نتائج', 'جرّب كلمة أخرى أو اختر قسماً مختلفاً.', '')}
    </div></div>
  </div>`, {
    after() {
      document.getElementById('law-search')?.addEventListener('submit', (e) => {
        e.preventDefault()
        const v = new FormData(e.target).get('q') || ''
        navigate(`/laws?q=${encodeURIComponent(v)}&category=${cat}`)
      })
    },
  })
}

export async function lawDetail({ params }) {
  let law
  try {
    const res = await get(`/laws/${params.id}`)
    law = res.law
  } catch (e) {
    return layout(`<div class="page">${errorCard(e.message, false)}<a class="btn btn-ghost" href="#/laws">رجوع</a></div>`)
  }
  return layout(`
  <div class="page">
    <a class="btn btn-ghost btn-sm mb-2" href="#/laws"><i class="fa-solid fa-arrow-right"></i> المكتبة</a>
    <div class="card">
      <div class="card-head">
        <div class="grow"><h3 style="font-size:16px">${escapeHtml(law.title)}</h3>
          <div class="tiny muted">${escapeHtml(law.reference || '')}</div></div>
        ${law.verified ? '<span class="badge badge-green">موثّقة من المدير</span>' : '<span class="badge badge-amber">قيد المراجعة</span>'}
      </div>
      <div class="card-body">
        ${law.summary ? `<div class="alert alert-info" style="font-size:13px"><i class="fa-solid fa-circle-info"></i><div>${escapeHtml(law.summary)}</div></div>` : ''}
        <div class="law-body">${escapeHtml(law.body || '')}</div>
        <div class="divider"></div>
        <p class="tiny muted">آخر تحديث: ${formatDate(law.updated_at || law.created_at, true)} — ${escapeHtml(LAW_GROUPS[law.category_slug] || law.category_slug || '')}</p>
      </div>
    </div>
    ${isAdminUser() ? `<div class="card"><div class="card-body">
      <button class="btn btn-ghost btn-block" id="edit-law"><i class="fa-solid fa-pen"></i> تعديل هذه المادة</button>
    </div></div>` : ''}
  </div>`, {
    after() {
      document.getElementById('edit-law')?.addEventListener('click', () => openLawEditor(law))
    },
  })
}

export function openLawEditor(law = null, done = () => navigate('/admin/laws')) {
  const isNew = !law
  modal({
    title: isNew ? 'إضافة مادة قانونية' : 'تعديل مادة قانونية',
    wide: true,
    body: `<div class="field"><label class="label">العنوان</label>
        <input class="input" id="lw-title" value="${escapeHtml(law?.title || '')}" placeholder="قانون الإجراءات الجزائية — المادة …"></div>
      <div class="row-2">
        <div class="field"><label class="label">القسم</label>
          <select class="select" id="lw-cat">
            ${Object.entries(LAW_GROUPS).map(([k, v]) => `<option value="${k}" ${law?.category_slug === k ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('')}
          </select></div>
        <div class="field"><label class="label">المرجع</label>
          <input class="input" id="lw-ref" value="${escapeHtml(law?.reference || '')}" placeholder="الأمر 66-155"></div>
      </div>
      <div class="field"><label class="label">الملخص</label>
        <textarea class="textarea" id="lw-sum" rows="2">${escapeHtml(law?.summary || '')}</textarea></div>
      <div class="field"><label class="label">النص / المواد</label>
        <textarea class="textarea" id="lw-body" rows="12">${escapeHtml(law?.body || '')}</textarea></div>
      <div class="row-2">
        <div class="field"><label class="label">الكلمات المفتاحية</label>
          <input class="input" id="lw-tags" value="${escapeHtml(law?.tags || '')}" placeholder="توقيف,نيابة,حبس"></div>
        <div class="field"><label class="label">الحالة</label>
          <select class="select" id="lw-verified">
            <option value="1" ${law?.verified !== 0 ? 'selected' : ''}>موثّقة</option>
            <option value="0" ${law?.verified === 0 ? 'selected' : ''}>تحتاج مراجعة</option>
          </select></div>
      </div>`,
    footer: `<button class="btn btn-primary" data-save><i class="fa-solid fa-floppy-disk"></i> حفظ</button>
             <button class="btn btn-ghost" data-cancel>إلغاء</button>`,
    onMount(root, close) {
      root.querySelector('[data-cancel]').addEventListener('click', close)
      root.querySelector('[data-save]').addEventListener('click', async () => {
        const payload = {
          title: root.querySelector('#lw-title').value,
          categorySlug: root.querySelector('#lw-cat').value,
          reference: root.querySelector('#lw-ref').value,
          summary: root.querySelector('#lw-sum').value,
          body: root.querySelector('#lw-body').value,
          tags: root.querySelector('#lw-tags').value,
          verified: root.querySelector('#lw-verified').value === '1',
        }
        try {
          if (isNew) await post('/laws', payload)
          else await put(`/laws/${law.id}`, payload)
          close()
          toast('تم الحفظ', 'success')
          done()
        } catch (e) { toast(e.message, 'error') }
      })
    },
  })
}

/* ============================ العرائض ============================ */

export async function petitionsPage() {
  const g = guardUser()
  if (g) return g
  let templates = []
  let mine = []
  try {
    const [t, p] = await Promise.all([get('/petition-templates'), get('/petitions')])
    templates = t.templates
    mine = p.petitions
  } catch (e) {
    return layout(`<div class="page">${errorCard(e.message)}</div>`)
  }

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('العرائض', 'قوالب جاهزة — عدّلها ثم احفظها أو اطبعها')}
    <div class="section-title"><i class="fa-solid fa-file-lines"></i> القوالب</div>
    <div class="card"><div class="card-body flush">
      ${templates.map((t) => `<div class="list-item" data-tpl="${t.slug}" style="cursor:pointer">
        <div class="avatar sm" style="background:var(--green-100);color:var(--green-700)"><i class="fa-solid fa-file-signature"></i></div>
        <div class="list-item-main"><strong>${escapeHtml(t.title)}</strong><span>${escapeHtml(t.description || '')}</span></div>
        <i class="fa-solid fa-chevron-left tiny muted"></i>
      </div>`).join('')}
    </div></div>

    <div class="section-title"><i class="fa-solid fa-folder-open"></i> عرائضي (${mine.length})</div>
    <div class="card"><div class="card-body flush">
      ${mine.length ? mine.map((p) => `<div class="list-item" data-open="${p.id}">
        <div class="list-item-main"><strong>${escapeHtml(p.title)}</strong>
          <span>${escapeHtml(p.code)} · ${formatDate(p.updated_at || p.created_at)}</span></div>
        <div class="list-item-side"><button class="btn btn-ghost btn-sm" data-del-pet="${p.id}"><i class="fa-solid fa-trash"></i></button></div>
      </div>`).join('') : '<div class="empty"><i class="fa-solid fa-file-signature"></i><strong>لا عرائض محفوظة</strong><p>اختر قالباً من الأعلى وابدأ التحرير.</p></div>'}
    </div></div>
  </div>`, {
    after() {
      document.querySelectorAll('[data-tpl]').forEach((el) => el.addEventListener('click', () => {
        const tpl = templates.find((t) => t.slug === el.dataset.tpl)
        if (tpl) openPetition({ template: tpl })
      }))
      document.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', async (e) => {
        if (e.target.closest('[data-del-pet]')) return
        const p = mine.find((x) => String(x.id) === el.dataset.open)
        if (p) openPetition({ petition: p })
      }))
      document.querySelectorAll('[data-del-pet]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await confirmBox('حذف هذه العريضة؟', { danger: true, confirmText: 'حذف' }))) return
        try { await del(`/petitions/${b.dataset.delPet}`); toast('تم الحذف', 'success'); navigate('/petitions') }
        catch (e) { toast(e.message, 'error') }
      }))
    },
  })
}

function openPetition({ template = null, petition = null }) {
  const title = petition?.title || template?.title || ''
  const body = petition?.body || template?.body || ''
  modal({
    title: petition ? 'تحرير عريضة' : 'عريضة جديدة',
    wide: true,
    body: `<div class="field"><label class="label">عنوان العريضة</label>
        <input class="input" id="pt-title" value="${escapeHtml(title)}"></div>
      <div class="field"><label class="label">النص (عدّل النقاط والبيانات)</label>
        <textarea class="textarea" id="pt-body" rows="16" style="font-size:13.5px;line-height:1.9">${escapeHtml(body)}</textarea></div>
      <p class="help">البيانات التي تكتبها محفوظة في حسابك فقط.</p>`,
    footer: `<button class="btn btn-primary" data-save><i class="fa-solid fa-floppy-disk"></i> حفظ</button>
             <button class="btn btn-ghost" data-print><i class="fa-solid fa-print"></i> طباعة</button>
             <button class="btn btn-ghost" data-cancel>إغلاق</button>`,
    onMount(root, close) {
      root.querySelector('[data-cancel]').addEventListener('click', close)
      root.querySelector('[data-print]').addEventListener('click', () => {
        const w = window.open('', '_blank')
        if (!w) return toast('المتصفح منع النافذة', 'warn')
        w.document.write(`<html dir="rtl"><head><meta charset="utf-8"><title>${escapeHtml(root.querySelector('#pt-title').value)}</title>
          <style>body{font-family:'Cairo',serif;padding:40px;line-height:2;white-space:pre-wrap;font-size:15px}</style></head>
          <body>${escapeHtml(root.querySelector('#pt-body').value)}</body></html>`)
        w.document.close()
        w.print()
      })
      root.querySelector('[data-save]').addEventListener('click', async () => {
        const payload = {
          id: petition?.id,
          title: root.querySelector('#pt-title').value,
          body: root.querySelector('#pt-body').value,
          templateSlug: petition?.template_slug || template?.slug || null,
        }
        try {
          const r = await post('/petitions', payload)
          close()
          toast('تم حفظ العريضة ' + (r.code || ''), 'success')
          navigate('/petitions')
        } catch (e) { toast(e.message, 'error') }
      })
    },
  })
}

/* ============================ الوصولات ============================ */

export async function receiptsPage() {
  const g = guardUser()
  if (g) return g
  let list = []
  try {
    const r = await get('/receipts')
    list = r.receipts
  } catch (e) {
    return layout(`<div class="page">${errorCard(e.message)}</div>`)
  }
  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('وصولات الحقوق', `${list.length} وصل`)}
    <div class="card"><div class="card-body flush">
      ${list.length ? list.map((r) => `<a class="list-item" href="#/receipt/${r.serial}">
        <div class="avatar sm" style="background:var(--gold-100);color:var(--gold-600)"><i class="fa-solid fa-receipt"></i></div>
        <div class="list-item-main"><strong>${escapeHtml(r.serial)}</strong>
          <span>${escapeHtml(r.cons_code || '')} · ${formatDate(r.issued_at)} · ${escapeHtml(r.client_name || '')}</span></div>
        <div class="list-item-side">
          <strong style="font-size:13px">${price(r.amount)}</strong>
          ${r.status === 'issued' ? '<span class="badge badge-green">ساري</span>' : '<span class="badge badge-red">ملغى</span>'}
        </div>
      </a>`).join('') : emptyState('fa-receipt', 'لا وصولات', 'تُصدر الوصولات بعد تأكيد المدير للدفع.', '')}
    </div></div>
  </div>`)
}

export async function receiptView({ params }) {
  const g = guardUser()
  if (g) return g
  const mode = params.mode || 'byId'
  let data
  try {
    data = await get(mode === 'cons' ? `/receipts/${params.key}?mode=cons` : `/receipts/${encodeURIComponent(params.key)}`)
  } catch (e) {
    return layout(`<div class="page">${errorCard('الوصل غير موجود — قد لم يُصدر بعد.', false)}<a class="btn btn-ghost" href="#/receipts">الوصولات</a></div>`)
  }
  const r = data.receipt
  const office = r.office || {}

  return layout(`
  ${contactBar()}
  <div class="page" style="max-width:720px">
    <div class="flex between mb-2">
      <a class="btn btn-ghost btn-sm" href="#/receipts"><i class="fa-solid fa-arrow-right"></i> رجوع</a>
      ${isAdminUser() && r.status === 'issued' ? `<button class="btn btn-danger btn-sm" id="revoke"><i class="fa-solid fa-ban"></i> إلغاء الوصل</button>` : ''}
    </div>

    <div class="receipt">
      <div class="receipt-head">
        <div>
          <div style="font-size:15px;font-weight:800">${escapeHtml(office.name || '')}</div>
          <div class="tiny muted">${escapeHtml(office.address || '')}</div>
          <div class="tiny muted" dir="ltr">${escapeHtml(office.phone || '')}</div>
        </div>
        <div class="receipt-serial">
          <div class="tiny muted">وصل حقوق</div>
          <strong>${escapeHtml(r.serial)}</strong>
        </div>
      </div>
      <div class="perforation"></div>
      <div class="receipt-body">
        <div class="receipt-row"><span class="k">الزبون</span><span class="v">${escapeHtml(r.clientName || '')}</span></div>
        <div class="receipt-row"><span class="k">الملف</span><span class="v">${escapeHtml(r.consultationCode || '')} — ${escapeHtml(r.subject || '')}</span></div>
        <div class="receipt-row"><span class="k">تاريخ الإصدار</span><span class="v">${formatDate(r.issued_at, true)}</span></div>
        <div class="receipt-row"><span class="k">كود التحقق</span><span class="v mono" dir="ltr">${escapeHtml(r.verify_code)}</span></div>
        <div class="receipt-amount">
          <span>المبلغ المدفوع</span>
          <strong>${price(r.amount)}</strong>
        </div>
        <div class="receipt-status ${r.status === 'revoked' ? 'revoked' : ''}">
          ${r.status === 'issued' ? '<i class="fa-solid fa-circle-check"></i> وصل ساري' : '<i class="fa-solid fa-ban"></i> وصل ملغى'}
        </div>
        ${r.note ? `<p class="small muted mt-1">${escapeHtml(r.note)}</p>` : ''}
      </div>
      <div class="perforation"></div>
      <div class="receipt-foot">
        <p class="tiny muted">${escapeHtml(office.legal || '')} — للتحقق: <span dir="ltr">/verify/${escapeHtml(r.verify_code)}</span></p>
      </div>
    </div>

    <div class="receipt-actions">
      <button class="btn btn-primary" id="copy-code"><i class="fa-solid fa-copy"></i> نسخ كود التحقق</button>
      <button class="btn btn-ghost" id="print-receipt"><i class="fa-solid fa-print"></i> طباعة</button>
      <a class="btn btn-ghost" href="#/verify/${encodeURIComponent(r.verify_code)}"><i class="fa-solid fa-shield-check"></i> صفحة التحقق</a>
    </div>
  </div>`, {
    after() {
      document.getElementById('copy-code')?.addEventListener('click', () => copyText(r.verify_code))
      document.getElementById('print-receipt')?.addEventListener('click', () => window.print())
      document.getElementById('revoke')?.addEventListener('click', async () => {
        if (!(await confirmBox('إلغاء هذا الوصل؟ سيبقى محفوظاً لكن حالته تصبح «ملغى».', { danger: true }))) return
        try { await post(`/receipts/${r.id}/revoke`); toast('تم إلغاء الوصل', 'success'); navigate('/receipts') }
        catch (e) { toast(e.message, 'error') }
      })
    },
  })
}

/* ============================ التحقق ============================ */

export async function verifyPage({ params }) {
  const code = params?.code || ''
  let result = null
  if (code) {
    try {
      result = await get(`/verify/${encodeURIComponent(code)}`)
    } catch { result = { found: false } }
  }
  return layout(`
  ${contactBar()}
  <div class="page" style="max-width:560px">
    ${pageHeader('التحقق من وصل', 'أدخل كود التحقق للتأكد من صحة الوصل')}
    <form id="verify-form" class="card"><div class="card-body">
      <div class="field"><label class="label">كود التحقق</label>
        <input class="input" id="vcode" dir="ltr" value="${escapeHtml(code)}" placeholder="ABCD2345XY" style="letter-spacing:2px;text-align:center;font-weight:700"></div>
      <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-shield-check"></i> تحقق</button>
    </div></form>

    ${result ? (result.found ? `<div class="card mt-2"><div class="card-body">
      <div class="alert ${result.valid ? 'alert-success' : 'alert-danger'}">
        <i class="fa-solid ${result.valid ? 'fa-circle-check' : 'fa-circle-exclamation'}"></i>
        <div><strong>${result.valid ? 'وصل صحيح وساري' : 'وصل ملغى'}</strong><br>
        ${escapeHtml(result.receipt.office || '')}</div>
      </div>
      <div class="receipt-row"><span class="k">الرقم</span><span class="v mono">${escapeHtml(result.receipt.serial)}</span></div>
      <div class="receipt-row"><span class="k">الملف</span><span class="v">${escapeHtml(result.receipt.consultationCode)}</span></div>
      <div class="receipt-row"><span class="k">المبلغ</span><span class="v">${price(result.receipt.amount)}</span></div>
      <div class="receipt-row"><span class="k">التاريخ</span><span class="v">${formatDate(result.receipt.issuedAt, true)}</span></div>
    </div></div>` : `<div class="card mt-2"><div class="card-body">
      <div class="alert alert-warn"><i class="fa-solid fa-triangle-exclamation"></i>
      <div><strong>لم يُعثر على هذا الكود.</strong> تحقق من الكتابة أو تواصل مع المكتب.</div></div>
    </div></div>`) : ''}
  </div>`, {
    after() {
      document.getElementById('verify-form')?.addEventListener('submit', (e) => {
        e.preventDefault()
        const v = document.getElementById('vcode').value.trim()
        if (v) navigate('/verify/' + encodeURIComponent(v))
      })
    },
  })
}

/* ============================ التنبيهات ============================ */

export async function notificationsPage() {
  const g = guardUser()
  if (g) return g
  let items = []
  try {
    const r = await get('/notifications')
    items = r.notifications
  } catch (e) {
    return layout(`<div class="page">${errorCard(e.message)}</div>`)
  }

  const permission = ('Notification' in window) ? Notification.permission : 'unsupported'

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('التنبيهات', `${items.filter((n) => !n.read).length} غير مقروء`)}
    ${permission !== 'granted' ? `<div class="card"><div class="card-body">
      <div class="flex between items-center wrap gap-1">
        <div><strong style="font-size:13.5px"><i class="fa-solid fa-bell" style="color:var(--gold-500)"></i> تفعيل تنبيهات النظام</strong>
        <div class="tiny muted">${permission === 'denied' ? 'التنبيهات مرفوضة من إعدادات المتصفح — فعّلها من إعدادات الموقع.' : 'ستصلك تنبيهات عند وصول رسالة أو رد جديد.'}</div></div>
        <button class="btn btn-gold btn-sm" id="enable-notif"><i class="fa-solid fa-bell"></i> تفعيل</button>
      </div>
    </div></div>` : ''}
    <div class="card mt-2"><div class="card-body flush">
      ${items.length ? items.map((n) => `<a class="list-item ${n.read ? '' : 'unread'}" href="${n.link || '#/'}">
        <div class="avatar sm" style="background:var(--green-100);color:var(--green-700)">
          <i class="fa-solid ${n.kind === 'success' ? 'fa-circle-check' : n.kind === 'warn' ? 'fa-triangle-exclamation' : n.kind === 'message' ? 'fa-comment' : 'fa-bell'}"></i></div>
        <div class="list-item-main"><strong>${escapeHtml(n.title)}</strong>
          <span>${escapeHtml(n.body || '')}</span></div>
        <div class="list-item-side"><span class="time">${timeAgo(n.createdAt)}</span></div>
      </a>`).join('') : emptyState('fa-bell-slash', 'لا تنبيهات', 'ستظهر هنا التنبيهات والرسائل الجديدة.', '')}
    </div></div>
    ${items.length ? `<div class="mt-2"><button class="btn btn-ghost btn-block" id="read-all">تعليم الكل كمقروء</button></div>` : ''}
  </div>`, {
    after() {
      document.getElementById('enable-notif')?.addEventListener('click', async () => {
        const p = await askNotificationPermission()
        toast(p === 'granted' ? 'تم تفعيل التنبيهات' : 'لم يتم التفعيل — راجع إعدادات المتصفح', p === 'granted' ? 'success' : 'warn')
        navigate('/notifications')
      })
      document.getElementById('read-all')?.addEventListener('click', async () => {
        await post('/notifications/read', {})
        await refreshNotifications({ quiet: true, announce: false })
        toast('تم تعليم الكل كمقروء', 'success')
        navigate('/notifications')
      })
      post('/notifications/read', {}).then(() => refreshNotifications({ quiet: true, announce: false })).catch(() => {})
    },
  })
}

/* ============================ حسابي ============================ */

export async function profilePage() {
  const g = guardUser()
  if (g) return g
  const u = state.user

  return layout(`
  ${contactBar()}
  <div class="page" style="max-width:600px">
    ${pageHeader('حسابي', 'تعديل بياناتك وربط بريد Gmail')}
    <div class="card"><div class="card-body">
      <div class="flex items-center gap-1 mb-2">
        <div class="avatar" style="width:52px;height:52px;font-size:20px">${escapeHtml((u.name || '؟').slice(0, 2))}</div>
        <div><strong style="display:block">${escapeHtml(u.name)}</strong>
          <span class="tiny muted">${escapeHtml(roleLabel(u.role))} · ${escapeHtml(u.email)}</span></div>
      </div>
      <form id="profile-form">
        <div class="field"><label class="label">الاسم الكامل</label>
          <input class="input" name="name" value="${escapeHtml(u.name)}"></div>
        <div class="row-2">
          <div class="field"><label class="label">الهاتف</label>
            <input class="input" name="phone" dir="ltr" value="${escapeHtml(u.phone || '')}"></div>
          <div class="field"><label class="label">الولاية</label>
            <input class="input" name="city" value="${escapeHtml(u.city || '')}"></div>
        </div>
        <div class="divider"></div>
        <div class="field"><label class="label">كلمة المرور الحالية</label>
          <input class="input" name="currentPassword" type="password" placeholder="لازم فقط عند تغيير كلمة المرور"></div>
        <div class="field"><label class="label">كلمة مرور جديدة</label>
          <input class="input" name="password" type="password" placeholder="6 أحرف على الأقل"></div>
        <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-floppy-disk"></i> حفظ التعديلات</button>
      </form>
    </div></div>

    <div class="card"><div class="card-head"><h3><i class="fa-brands fa-google" style="color:#c9a227"></i> ربط بريد Gmail</h3></div>
      <div class="card-body">
        ${u.googleEmail ? `<div class="alert alert-success"><i class="fa-solid fa-circle-check"></i>
          <div>بريدك المرتبط: <strong dir="ltr">${escapeHtml(u.googleEmail)}</strong><br>
          <span class="tiny">يمكنك الدخول بهذه الصفحة بأي من بريديك.</span></div></div>` : `
          <p class="small muted mb-2">اربط بريد Gmail لتتمكن من الدخول به. يرسل الطلب إلى المدير للموافقة.</p>
          <form id="gmail-form">
            <div class="field"><label class="label">بريد Gmail</label>
              <input class="input" name="gmail" type="email" dir="ltr" placeholder="you@gmail.com"></div>
            <button class="btn btn-ghost btn-block" type="submit"><i class="fa-brands fa-google"></i> إرسال طلب الربط</button>
          </form>`}
      </div>
    </div>

    <div class="card"><div class="card-body flex between items-center wrap gap-1">
      <div><strong style="font-size:13.5px">تسجيل الخروج</strong>
        <div class="tiny muted">على هذا الجهاز أو على كل الأجهزة.</div></div>
      <div class="flex gap-1">
        <button class="btn btn-ghost btn-sm" id="logout-one">خروج</button>
        <button class="btn btn-danger btn-sm" id="logout-all">من كل الأجهزة</button>
      </div>
    </div></div>
  </div>`, {
    after() {
      document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
        e.preventDefault()
        const fd = new FormData(e.target)
        try {
          await put('/auth/me', {
            name: fd.get('name'), phone: fd.get('phone'), city: fd.get('city'),
            password: fd.get('password') || undefined,
            currentPassword: fd.get('currentPassword') || undefined,
          })
          state.user.name = fd.get('name')
          state.user.phone = fd.get('phone')
          state.user.city = fd.get('city')
          toast('تم حفظ التعديلات', 'success')
          navigate('/profile')
        } catch (err) { toast(err.message, 'error') }
      })
      document.getElementById('gmail-form')?.addEventListener('submit', async (e) => {
        e.preventDefault()
        const gmail = new FormData(e.target).get('gmail')
        try {
          const r = await post('/auth/link-email', { gmail })
          toast(r.message || 'تم إرسال الطلب', 'success')
        } catch (err) { toast(err.message, 'error') }
      })
      document.getElementById('logout-one')?.addEventListener('click', async () => {
        await post('/auth/logout'); state.user = null; toast('تم الخروج', 'success'); navigate('/')
      })
      document.getElementById('logout-all')?.addEventListener('click', async () => {
        if (!(await confirmBox('تسجيل الخروج من كل الأجهزة؟', { danger: true }))) return
        await post('/auth/logout-all'); state.user = null; toast('تم الخروج من كل الأجهزة', 'success'); navigate('/')
      })
    },
  })
}

/* ============================ دليل المكتب ============================ */

export async function directoryPage() {
  let team = []
  try { const r = await get('/directory'); team = r.team } catch { team = [] }
  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('فريق المكتب', 'المستشارون والخبراء')}
    <div class="card"><div class="card-body flush">
      ${team.length ? team.map((t) => `<div class="list-item" style="cursor:default">
        <div class="avatar">${escapeHtml((t.name || '؟').slice(0, 2))}</div>
        <div class="list-item-main"><strong>${escapeHtml(t.name)}</strong>
          <span>${escapeHtml(roleLabel(t.role))}${t.speciality ? ' · ' + escapeHtml(t.speciality) : ''}</span></div>
        <div class="list-item-side">
          ${t.online ? '<span class="badge badge-green"><span class="online-dot"></span> متصل</span>'
            : '<span class="badge badge-gray">غير متصل</span>'}
        </div>
      </div>`).join('') : emptyState('fa-users', 'لا أعضاء', 'لم يُضف مستشارون بعد.', '')}
    </div></div>
    <div class="card"><div class="card-body">
      <div class="flex items-center gap-1 mb-1"><i class="fa-solid fa-headset" style="color:var(--gold-500)"></i>
        <strong style="font-size:13.5px">تواصل مع المكتب</strong></div>
      <p class="small muted">${escapeHtml(state.settings.office_phone || '')} — ${escapeHtml(state.settings.office_hours || '')}</p>
      <a class="btn btn-ghost btn-sm mt-1" href="tel:${escapeHtml(state.settings.office_phone || '')}"><i class="fa-solid fa-phone"></i> اتصال</a>
    </div></div>
  </div>`)
}

/* ============================ شروط الخدمة ============================ */

export async function termsPage() {
  return layout(`
  <div class="page" style="max-width:720px">
    ${pageHeader('شروط الخدمة', 'آخر تحديث ' + formatDate(new Date().toISOString()))}
    <div class="card"><div class="card-body" style="line-height:2;font-size:13.5px">
      <p><strong>1. طبيعة الخدمة:</strong> المنصة وسيلة لتقديم استشارات قانونية عن بعد، ولا تُغني عن حضور موكل أمام الجهات القضائية.</p>
      <p><strong>2. السرية:</strong> تُعامل بياناتك بسرية تامة، ولا تُستخدم إلا لمعالجة ملفك.</p>
      <p><strong>3. الأتعاب:</strong> يحدد المدير مبلغ الأتعاب بعد مراجعة الملف، ويُؤكد الدفع قبل إتاحة الرد النهائي.</p>
      <p><strong>4. التحقق من الوصولات:</strong> كل وصل يحمل كود تحقق فريداً يمكن التحقق منه عبر هذه المنصة.</p>
      <p><strong>5. القانون المطبق:</strong> تخضع هذه الخدمة للقانون الجزائري.</p>
    </div></div>
  </div>`)
}
