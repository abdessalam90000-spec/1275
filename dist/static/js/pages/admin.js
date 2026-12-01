/* ==========================================================
   صفحات الإدارة (المدير): الحسابات، الاستشارات، القوانين، العرائض،
   المدفوعات، الوصولات، الإعدادات، سجل العمليات
   ========================================================== */
import {
  state, layout, get, post, put, del, navigate, toast, escapeHtml, price,
  formatDate, timeAgo, statusBadge, payBadge, modal, confirmBox,
  isAdminUser, roleLabel, refreshNotifications,
} from '../core.js'
import { pageHeader, emptyState, errorCard, guardAdmin, guardUser, contactBar } from '../ui.js'
import { openLawEditor } from './content.js'

/* ============================ لوحة القيادة ============================ */

export async function adminHome() {
  const g = guardAdmin()
  if (g) return g
  let d
  try { d = await get('/admin/stats') } catch (e) { return layout(`<div class="page">${errorCard(e.message)}</div>`) }
  const s = d.stats

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('لوحة القيادة', 'نظرة عامة على المكتب', '<a class="btn btn-ghost btn-sm" href="#/admin/audit"><i class="fa-solid fa-clock-rotate-left"></i> السجل</a>')}
    <div class="stat-grid">
      <div class="stat-card"><div class="k">استشارات مفتوحة</div><div class="v">${s.openCons}</div></div>
      <div class="stat-card gold"><div class="k">بانتظار المراجعة</div><div class="v">${s.reviewCons}</div></div>
      <div class="stat-card blue"><div class="k">بانتظار الدفع</div><div class="v">${s.answeredCons}</div></div>
      <div class="stat-card red"><div class="k">مداخيل مؤكدة</div><div class="v">${price(s.revenue)}</div></div>
    </div>
    <div class="stat-grid mt-2">
      <div class="stat-card"><div class="k">الحسابات</div><div class="v">${s.users}</div></div>
      <div class="stat-card"><div class="k">زبائن</div><div class="v">${s.clients}</div></div>
      <div class="stat-card"><div class="k">مستشارون</div><div class="v">${s.advisors}</div></div>
      <div class="stat-card"><div class="k">مجمّدة</div><div class="v">${s.frozen}</div></div>
    </div>

    <div class="section-title"><i class="fa-solid fa-clock-rotate-left"></i> أحدث الملفات</div>
    <div class="card"><div class="card-body flush">
      ${(d.recent || []).length ? d.recent.map((c) => `<a class="list-item" href="#/c/${c.id}">
        <div class="list-item-main"><strong>${escapeHtml(c.subject)}</strong>
          <span>${escapeHtml(c.code)} · ${escapeHtml(c.client_name || '')} · ${timeAgo(c.created_at)}</span></div>
        <div class="list-item-side">${statusBadge(c.status)}</div>
      </a>`).join('') : '<div class="empty"><i class="fa-solid fa-inbox"></i><strong>لا ملفات بعد</strong></div>'}
    </div></div>

    <div class="section-title"><i class="fa-solid fa-chart-simple"></i> التوزيع حسب القسم</div>
    <div class="card"><div class="card-body">
      ${(d.byCategory || []).map((c) => {
        const max = Math.max(...d.byCategory.map((x) => Number(x.n) || 1), 1)
        const w = Math.round(((Number(c.n) || 0) / max) * 100)
        return `<div style="margin-bottom:10px">
          <div class="flex between tiny"><span>${escapeHtml(c.name)}</span><strong>${c.n}</strong></div>
          <div style="height:7px;background:#eef2f1;border-radius:6px;margin-top:4px">
            <div style="height:7px;width:${w}%;background:linear-gradient(90deg,var(--green-600),var(--green-400,#3fae9b));border-radius:6px"></div>
          </div></div>`
      }).join('') || '<p class="tiny muted">لا بيانات</p>'}
    </div></div>
  </div>`)
}

/* ============================ الحسابات ============================ */

export async function adminUsers({ query }) {
  const g = guardAdmin()
  if (g) return g
  const role = query?.role || 'all'
  const q = query?.q || ''
  let data
  try { data = await get(`/admin/users?role=${encodeURIComponent(role)}&q=${encodeURIComponent(q)}`) }
  catch (e) { return layout(`<div class="page">${errorCard(e.message)}</div>`) }

  const users = data.users
  const linkReqs = users.filter((u) => u.linkRequest)
  const filters = [['all', 'الكل'], ['client', 'زبائن'], ['advisor', 'مستشارون'], ['expert', 'خبراء'], ['admin', 'مدراء']]

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('إدارة الحسابات', `${users.length} حساب`, '<button class="btn btn-primary btn-sm" id="add-user"><i class="fa-solid fa-user-plus"></i> حساب جديد</button>')}
    <form class="card" id="user-search"><div class="card-body">
      <div class="flex gap-1 wrap">
        <input class="input" name="q" value="${escapeHtml(q)}" placeholder="ابحث بالاسم، البريد، الهاتف…">
        <button class="btn btn-ghost" type="submit"><i class="fa-solid fa-magnifying-glass"></i></button>
      </div>
      <div class="chips-scroll mt-2">
        ${filters.map(([k, l]) => `<a class="chip ${role === k ? 'active' : ''}" href="#/admin/users?role=${k}">${l}</a>`).join('')}
      </div>
    </div></form>

    ${linkReqs.length ? `<div class="card"><div class="card-head"><h3><i class="fa-brands fa-google" style="color:#c9a227"></i> طلبات ربط بريد Gmail</h3></div>
      <div class="card-body flush">${linkReqs.map((u) => `<div class="list-item" style="cursor:default">
        <div class="avatar sm">${escapeHtml(u.name.slice(0, 2))}</div>
        <div class="list-item-main"><strong>${escapeHtml(u.name)}</strong>
          <span dir="ltr">${escapeHtml(u.linkRequest.gmail)}</span></div>
        <div class="flex gap-1">
          <button class="btn btn-primary btn-sm" data-approve="${u.id}" data-gmail="${escapeHtml(u.linkRequest.gmail)}">موافقة</button>
          <button class="btn btn-ghost btn-sm" data-dismiss="${u.id}">رفض</button>
        </div>
      </div>`).join('')}</div></div>` : ''}

    <div class="card"><div class="card-body flush">
      ${users.length ? users.map((u) => `<div class="list-item" style="cursor:default;align-items:flex-start">
        <div class="avatar sm" style="background:${u.role === 'admin' ? 'var(--gold-100)' : 'var(--green-100)'};color:var(--green-800)">
          ${escapeHtml(u.name.slice(0, 2))}</div>
        <div class="list-item-main" style="padding-top:2px">
          <strong>${escapeHtml(u.name)}
            ${u.frozen ? '<span class="badge badge-red" style="margin-inline-start:6px">مجمّد</span>' : ''}
            ${!u.active ? '<span class="badge badge-gray" style="margin-inline-start:4px">معطّل</span>' : ''}
          </strong>
          <span dir="ltr">${escapeHtml(u.email)}${u.googleEmail ? ' · G:' + escapeHtml(u.googleEmail) : ''}</span>
          <span>${escapeHtml(roleLabel(u.role))}${u.speciality ? ' · ' + escapeHtml(u.speciality) : ''} · ${escapeHtml(u.phone || '—')}</span>
          <span class="tiny">${u.consCount ? u.consCount + ' استشارة · ' : ''}${u.assignedCount ? u.assignedCount + ' موكّلة · ' : ''}${formatDate(u.createdAt)}</span>
        </div>
        <div class="flex gap-1" style="flex-wrap:wrap;justify-content:flex-end;max-width:230px">
          <button class="btn btn-ghost btn-sm" data-edit-user="${u.id}"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-ghost btn-sm" data-freeze="${u.id}" data-frozen="${u.frozen ? 1 : 0}" title="${u.frozen ? 'رفع التجميد' : 'تجميد'}">
            <i class="fa-solid ${u.frozen ? 'fa-lock-open' : 'fa-snowflake'}"></i></button>
          <button class="btn btn-danger btn-sm" data-del-user="${u.id}" data-name="${escapeHtml(u.name)}"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`).join('') : emptyState('fa-users', 'لا حسابات', 'أضف حساباً جديداً.', '')}
    </div></div>
  </div>`, {
    after() {
      document.getElementById('user-search')?.addEventListener('submit', (e) => {
        e.preventDefault()
        const v = new FormData(e.target).get('q') || ''
        navigate(`/admin/users?role=${role}&q=${encodeURIComponent(v)}`)
      })
      document.getElementById('add-user')?.addEventListener('click', () => openUserEditor())
      document.querySelectorAll('[data-edit-user]').forEach((b) => b.addEventListener('click', () => {
        const u = users.find((x) => String(x.id) === b.dataset.editUser)
        if (u) openUserEditor(u)
      }))
      document.querySelectorAll('[data-freeze]').forEach((b) => b.addEventListener('click', async () => {
        const frozen = b.dataset.frozen === '1'
        if (frozen) {
          try { await post(`/admin/users/${b.dataset.freeze}/freeze`, { frozen: false }); toast('تم رفع التجميد', 'success'); navigate('/admin/users') }
          catch (e) { toast(e.message, 'error') }
          return
        }
        const reason = await askReason('سبب تجميد الحساب')
        if (reason === null) return
        try { await post(`/admin/users/${b.dataset.freeze}/freeze`, { frozen: true, reason }); toast('تم تجميد الحساب', 'success'); navigate('/admin/users') }
        catch (e) { toast(e.message, 'error') }
      }))
      document.querySelectorAll('[data-del-user]').forEach((b) => b.addEventListener('click', async () => {
        const ok = await confirmBox(`حذف حساب «${b.dataset.name}» نهائياً مع استشاراته؟ لا يمكن التراجع.`, { danger: true, confirmText: 'حذف نهائي' })
        if (!ok) return
        try { await del(`/admin/users/${b.dataset.delUser}`); toast('تم الحذف', 'success'); navigate('/admin/users') }
        catch (e) { toast(e.message, 'error') }
      }))
      document.querySelectorAll('[data-approve]').forEach((b) => b.addEventListener('click', async () => {
        try { await post(`/admin/users/${b.dataset.approve}/link-approve`, { gmail: b.dataset.gmail }); toast('تم ربط البريد', 'success'); navigate('/admin/users') }
        catch (e) { toast(e.message, 'error') }
      }))
      document.querySelectorAll('[data-dismiss]').forEach((b) => b.addEventListener('click', async () => {
        try { await post(`/admin/users/${b.dataset.dismiss}/link-dismiss`, {}); toast('تم الرفض', 'success'); navigate('/admin/users') }
        catch (e) { toast(e.message, 'error') }
      }))
    },
  })
}

function askReason(title) {
  return new Promise((resolve) => {
    modal({
      title,
      body: `<div class="field"><label class="label">السبب (يظهر للمستخدم)</label>
        <textarea class="textarea" id="reason-box" rows="3" placeholder="مثال: مخالفة شروط الخدمة"></textarea></div>`,
      footer: `<button class="btn btn-danger" data-ok>تأكيد</button><button class="btn btn-ghost" data-no>إلغاء</button>`,
      onMount(root, close) {
        root.querySelector('[data-ok]').addEventListener('click', () => {
          resolve(root.querySelector('#reason-box').value || 'غير محدد'); close()
        })
        root.querySelector('[data-no]').addEventListener('click', () => { resolve(null); close() })
      },
    })
  })
}

function openUserEditor(user = null) {
  const isNew = !user
  modal({
    title: isNew ? 'حساب جديد' : 'تعديل الحساب',
    wide: true,
    body: `
      <div class="row-2">
        <div class="field"><label class="label">الاسم الكامل</label>
          <input class="input" id="u-name" value="${escapeHtml(user?.name || '')}"></div>
        <div class="field"><label class="label">نوع الحساب</label>
          <select class="select" id="u-role">
            ${[['client', 'زبون'], ['advisor', 'مستشار'], ['expert', 'خبير'], ['admin', 'مدير']].map(([v, l]) =>
              `<option value="${v}" ${user?.role === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select></div>
      </div>
      <div class="row-2">
        <div class="field"><label class="label">البريد الإلكتروني</label>
          <input class="input" id="u-email" dir="ltr" value="${escapeHtml(user?.email || '')}"></div>
        <div class="field"><label class="label">بريد Gmail المرتبط</label>
          <input class="input" id="u-gmail" dir="ltr" value="${escapeHtml(user?.googleEmail || '')}" placeholder="اختياري"></div>
      </div>
      <div class="row-2">
        <div class="field"><label class="label">الهاتف</label>
          <input class="input" id="u-phone" dir="ltr" value="${escapeHtml(user?.phone || '')}"></div>
        <div class="field"><label class="label">الولاية</label>
          <input class="input" id="u-city" value="${escapeHtml(user?.city || '')}"></div>
      </div>
      <div class="field"><label class="label">التخصص</label>
        <input class="input" id="u-spec" value="${escapeHtml(user?.speciality || '')}" placeholder="القانون المدني، العقاري…"></div>
      <div class="field"><label class="label">${isNew ? 'كلمة المرور' : 'كلمة مرور جديدة (اتركها فارغة للإبقاء)'}</label>
        <input class="input" id="u-pass" type="password" placeholder="6 أحرف على الأقل"></div>
      <div class="field"><label class="label">ملاحظات داخلية</label>
        <textarea class="textarea" id="u-notes" rows="2">${escapeHtml(user?.notes || '')}</textarea></div>`,
    footer: `<button class="btn btn-primary" data-save><i class="fa-solid fa-floppy-disk"></i> حفظ</button>
             <button class="btn btn-ghost" data-cancel>إلغاء</button>`,
    onMount(root, close) {
      root.querySelector('[data-cancel]').addEventListener('click', close)
      root.querySelector('[data-save]').addEventListener('click', async () => {
        const payload = {
          name: root.querySelector('#u-name').value,
          role: root.querySelector('#u-role').value,
          email: root.querySelector('#u-email').value,
          googleEmail: root.querySelector('#u-gmail').value,
          phone: root.querySelector('#u-phone').value,
          city: root.querySelector('#u-city').value,
          speciality: root.querySelector('#u-spec').value,
          notes: root.querySelector('#u-notes').value,
        }
        const pass = root.querySelector('#u-pass').value
        if (pass) payload.password = pass
        try {
          if (isNew) await post('/admin/users', payload)
          else await put(`/admin/users/${user.id}`, payload)
          close(); toast('تم الحفظ', 'success'); navigate('/admin/users')
        } catch (e) { toast(e.message, 'error') }
      })
    },
  })
}

/* ============================ الاستشارات (مراجعة) ============================ */

export async function adminConsultations({ query }) {
  const g = guardAdmin()
  if (g) return g
  const status = query?.status || 'all'
  let list = []
  try { const r = await get(`/consultations?status=${status === 'all' ? 'all' : status}`); list = r.consultations }
  catch (e) { return layout(`<div class="page">${errorCard(e.message)}</div>`) }

  const filters = [
    ['all', 'الكل'], ['review', 'بانتظار المراجعة'], ['new', 'جديدة'], ['open', 'قيد المعالجة'],
    ['answered', 'بانتظار الدفع'], ['paid', 'مدفوعة'], ['archive', 'الأرشيف'],
  ]

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('إدارة الاستشارات', `${list.length} ملف — راجع الردود، حدّد الأتعاب، وقرّر الدفع`)}
    <div class="chips-scroll">
      ${filters.map(([k, l]) => `<a class="chip ${status === k ? 'active' : ''}" href="#/admin/consultations?status=${k}">${l}</a>`).join('')}
    </div>
    <div class="card"><div class="card-body flush">
      ${list.length ? list.map((c) => `<a class="list-item" href="#/c/${c.id}">
        <div class="avatar sm" style="background:${c.status === 'review' ? 'var(--gold-100)' : 'var(--green-100)'};color:var(--green-800)">
          <i class="fa-solid ${c.category?.icon || 'fa-folder'}"></i></div>
        <div class="list-item-main"><strong>${escapeHtml(c.subject)}</strong>
          <span>${escapeHtml(c.code)} · ${escapeHtml(c.client?.name || '')} · ${price(c.fee)} · ${timeAgo(c.lastMessageAt || c.createdAt)}</span></div>
        <div class="list-item-side">${c.unread ? `<span class="badge badge-red">${c.unread}</span>` : ''}${statusBadge(c.status)}</div>
      </a>`).join('') : emptyState('fa-inbox', 'لا ملفات', 'لا توجد استشارات في هذا التصنيف.', '')}
    </div></div>
  </div>`)
}

/* ============================ القوانين ============================ */

export async function adminLaws() {
  const g = guardAdmin()
  if (g) return g
  let laws = []
  try { const r = await get('/laws?category=all'); laws = r.laws } catch (e) { return layout(`<div class="page">${errorCard(e.message)}</div>`) }

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('إدارة مكتبة القوانين', `${laws.length} مادة — أضف، صحّح، واحذف`, '<button class="btn btn-primary btn-sm" id="add-law"><i class="fa-solid fa-plus"></i> مادة</button>')}
    <div class="alert alert-info">
      <i class="fa-solid fa-circle-info"></i>
      <div>القوانين المحمّلة (الإجراءات الجزائية، حماية المستهلك، قمع الغش، المدني…) ملخصات استرشادية. راجع النصوص الرسمية في الجريدة الرسمية قبل الاعتماد عليها.</div>
    </div>
    <div class="card"><div class="card-body flush">
      ${laws.length ? laws.map((l) => `<div class="list-item" style="cursor:default;align-items:flex-start">
        <div class="list-item-main">
          <strong>${escapeHtml(l.title)}</strong>
          <span>${escapeHtml(l.reference || '')}</span>
          <span class="tiny">${l.verified ? 'موثّقة' : 'تحتاج مراجعة'} · ${formatDate(l.updated_at)}</span>
        </div>
        <div class="flex gap-1">
          <a class="btn btn-ghost btn-sm" href="#/law/${l.id}"><i class="fa-solid fa-eye"></i></a>
          <button class="btn btn-ghost btn-sm" data-edit-law="${l.id}"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-danger btn-sm" data-del-law="${l.id}"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`).join('') : emptyState('fa-book', 'لا مواد', 'أضف أول مادة قانونية.', '')}
    </div></div>
  </div>`, {
    after() {
      document.getElementById('add-law')?.addEventListener('click', () => openLawEditor(null, () => navigate('/admin/laws')))
      document.querySelectorAll('[data-edit-law]').forEach((b) => b.addEventListener('click', async () => {
        try {
          const r = await get(`/laws/${b.dataset.editLaw}`)
          openLawEditor(r.law, () => navigate('/admin/laws'))
        } catch (e) { toast(e.message, 'error') }
      }))
      document.querySelectorAll('[data-del-law]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await confirmBox('حذف هذه المادة؟', { danger: true, confirmText: 'حذف' }))) return
        try { await del(`/laws/${b.dataset.delLaw}`); toast('تم الحذف', 'success'); navigate('/admin/laws') }
        catch (e) { toast(e.message, 'error') }
      }))
    },
  })
}

/* ============================ العرائض ============================ */

export async function adminPetitions() {
  const g = guardAdmin()
  if (g) return g
  let list = []
  let templates = []
  try {
    const [p, t] = await Promise.all([get('/petitions'), get('/petition-templates')])
    list = p.petitions; templates = t.templates
  } catch (e) { return layout(`<div class="page">${errorCard(e.message)}</div>`) }

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('العرائض', `${list.length} عريضة · ${templates.length} قالب`)}
    <div class="section-title"><i class="fa-solid fa-file-lines"></i> العرائض المحرّرة</div>
    <div class="card"><div class="card-body flush">
      ${list.length ? list.map((p) => `<div class="list-item" style="cursor:default">
        <div class="list-item-main"><strong>${escapeHtml(p.title)}</strong>
          <span>${escapeHtml(p.code)} · ${escapeHtml(p.client_name || '')} · ${formatDate(p.updated_at || p.created_at)}</span></div>
        <div class="flex gap-1">
          <button class="btn btn-ghost btn-sm" data-view-pet="${p.id}"><i class="fa-solid fa-eye"></i></button>
          <button class="btn btn-danger btn-sm" data-del-pet="${p.id}"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`).join('') : emptyState('fa-file-signature', 'لا عرائض', 'العرائض التي يحرّرها الزبائن تظهر هنا.', '')}
    </div></div>

    <div class="section-title"><i class="fa-solid fa-layer-group"></i> القوالب المتاحة</div>
    <div class="card"><div class="card-body flush">
      ${templates.map((t) => `<div class="list-item" style="cursor:pointer" data-tpl="${t.slug}">
        <div class="avatar sm" style="background:var(--green-100);color:var(--green-700)"><i class="fa-solid fa-file-signature"></i></div>
        <div class="list-item-main"><strong>${escapeHtml(t.title)}</strong><span>${escapeHtml(t.description || '')}</span></div>
        <i class="fa-solid fa-chevron-left tiny muted"></i>
      </div>`).join('')}
    </div></div>
  </div>`, {
    after() {
      document.querySelectorAll('[data-view-pet]').forEach((b) => b.addEventListener('click', () => {
        const p = list.find((x) => String(x.id) === b.dataset.viewPet)
        if (!p) return
        modal({
          title: p.title, wide: true,
          body: `<div class="tiny muted mb-1">${escapeHtml(p.code)}</div>
                 <div style="white-space:pre-wrap;line-height:1.95;font-size:13.5px">${escapeHtml(p.body)}</div>`,
          footer: '<button class="btn btn-ghost" data-close2>إغلاق</button>',
          onMount(root, close) { root.querySelector('[data-close2]').addEventListener('click', close) },
        })
      }))
      document.querySelectorAll('[data-del-pet]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await confirmBox('حذف العريضة؟', { danger: true }))) return
        try { await del(`/petitions/${b.dataset.delPet}`); toast('تم الحذف', 'success'); navigate('/admin/petitions') }
        catch (e) { toast(e.message, 'error') }
      }))
      document.querySelectorAll('[data-tpl]').forEach((el) => el.addEventListener('click', () => {
        const t = templates.find((x) => x.slug === el.dataset.tpl)
        if (!t) return
        modal({
          title: t.title, wide: true,
          body: `<div style="white-space:pre-wrap;line-height:1.95;font-size:13px">${escapeHtml(t.body)}</div>`,
          footer: '<button class="btn btn-ghost" data-close3>إغلاق</button>',
          onMount(root, close) { root.querySelector('[data-close3]').addEventListener('click', close) },
        })
      }))
    },
  })
}

/* ============================ المدفوعات ============================ */

export async function adminPayments() {
  const g = guardAdmin()
  if (g) return g
  let pays = []
  try { const r = await get('/admin/payments'); pays = r.payments } catch (e) { return layout(`<div class="page">${errorCard(e.message)}</div>`) }
  const total = pays.filter((p) => p.status === 'confirmed').reduce((n, p) => n + Number(p.amount || 0), 0)

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('المدفوعات', `${pays.length} عملية`)}
    <div class="stat-grid">
      <div class="stat-card red"><div class="k">مجموع المؤكد</div><div class="v">${price(total)}</div></div>
      <div class="stat-card gold"><div class="k">بانتظار التأكيد</div><div class="v">${pays.filter((p) => p.status === 'pending').length}</div></div>
      <div class="stat-card"><div class="k">عمليات</div><div class="v">${pays.length}</div></div>
      <div class="stat-card blue"><div class="k">مؤكدة</div><div class="v">${pays.filter((p) => p.status === 'confirmed').length}</div></div>
    </div>
    <div class="card mt-2"><div class="card-body flush">
      ${pays.length ? pays.map((p) => `<div class="list-item" style="cursor:default">
        <div class="avatar sm" style="background:var(--green-100);color:var(--green-700)"><i class="fa-solid fa-money-bill-wave"></i></div>
        <div class="list-item-main"><strong>${escapeHtml(p.code || '—')} — ${price(p.amount)}</strong>
          <span>${escapeHtml(p.client_name || '')} · ${escapeHtml(p.method)} · ${p.reference ? escapeHtml(p.reference) : ''}</span></div>
        <div class="list-item-side">
          <span class="badge ${p.status === 'confirmed' ? 'badge-green' : 'badge-amber'}">${p.status === 'confirmed' ? 'مؤكد' : 'بانتظار'}</span>
          <span class="time">${timeAgo(p.created_at)}</span>
        </div>
      </div>`).join('') : emptyState('fa-credit-card', 'لا مدفوعات', 'ستظهر العمليات هنا.', '')}
    </div></div>
  </div>`)
}

/* ============================ الوصولات ============================ */

export async function adminReceipts() {
  const g = guardAdmin()
  if (g) return g
  let list = []
  try { const r = await get('/receipts'); list = r.receipts } catch (e) { return layout(`<div class="page">${errorCard(e.message)}</div>`) }

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('وصولات الحقوق', `${list.length} وصل`)}
    <div class="card"><div class="card-body flush">
      ${list.length ? list.map((r) => `<a class="list-item" href="#/receipt/${r.serial}">
        <div class="avatar sm" style="background:var(--gold-100);color:var(--gold-600)"><i class="fa-solid fa-receipt"></i></div>
        <div class="list-item-main"><strong>${escapeHtml(r.serial)}</strong>
          <span>${escapeHtml(r.cons_code || '')} · ${escapeHtml(r.client_name || '')} · ${escapeHtml(r.verify_code)}</span></div>
        <div class="list-item-side"><strong style="font-size:13px">${price(r.amount)}</strong>
          ${r.status === 'issued' ? '<span class="badge badge-green">ساري</span>' : '<span class="badge badge-red">ملغى</span>'}</div>
      </a>`).join('') : emptyState('fa-receipt', 'لا وصولات', 'تُصدر من صفحة الملف بعد تأكيد الدفع.', '')}
    </div></div>
  </div>`)
}

/* ============================ الإعدادات ============================ */

export async function adminSettings() {
  const g = guardAdmin()
  if (g) return g
  let s = {}
  let cats = []
  try {
    const r = await get('/admin/settings')
    s = r.settings
    const c = await get('/settings')
    cats = c.categories || []
  } catch (e) { return layout(`<div class="page">${errorCard(e.message)}</div>`) }

  const field = (key, label, extra = '') => `<div class="field"><label class="label">${label}</label>
    <input class="input" name="${key}" value="${escapeHtml(s[key] || '')}" ${extra}></div>`

  return layout(`
  ${contactBar()}
  <div class="page" style="max-width:760px">
    ${pageHeader('الإعدادات', 'هاتف الشركة، العنوان، العملة، الأثمنة والدفع')}
    <form id="settings-form">
      <div class="card"><div class="card-head"><h3><i class="fa-solid fa-building-columns" style="color:var(--gold-500)"></i> هوية المكتب</h3></div>
        <div class="card-body">
          ${field('office_name', 'اسم المكتب الكامل')}
          <div class="row-2">${field('office_short', 'الاسم المختصر')}${field('office_tagline', 'الشعار')}</div>
          <div class="row-2">${field('office_phone', 'هاتف الشركة (يظهر أول الموقع)', 'dir="ltr"')}${field('office_phone2', 'هاتف ثانٍ', 'dir="ltr"')}</div>
          <div class="row-2">${field('office_whatsapp', 'واتساب', 'dir="ltr"')}${field('office_email', 'البريد الإلكتروني', 'dir="ltr"')}</div>
          ${field('office_address', 'العنوان')}
          <div class="row-2">${field('office_city', 'الولاية')}${field('office_hours', 'أوقات العمل')}</div>
          ${field('office_legal', 'معلومات قانونية (السجل التجاري…)')}
        </div></div>

      <div class="card"><div class="card-head"><h3><i class="fa-solid fa-coins" style="color:var(--gold-500)"></i> العملة والدفع</h3></div>
        <div class="card-body">
          <div class="row-2">
            <div class="field"><label class="label">رمز العملة</label>
              <input class="input" name="currency_symbol" value="${escapeHtml(s.currency_symbol || 'د.ج')}"></div>
            <div class="field"><label class="label">كود العملة</label>
              <input class="input" name="currency" value="${escapeHtml(s.currency || 'DZD')}" dir="ltr"></div>
          </div>
          ${field('payment_bank_name', 'البنك')}
          <div class="row-2">${field('payment_account', 'رقم الحساب', 'dir="ltr"')}${field('payment_iban', 'RIB / IBAN', 'dir="ltr"')}</div>
          <div class="field"><label class="label">تعليمات الدفع</label>
            <textarea class="textarea" name="payment_note" rows="3">${escapeHtml(s.payment_note || '')}</textarea></div>
        </div></div>

      <div class="card"><div class="card-head"><h3><i class="fa-solid fa-bullhorn" style="color:var(--gold-500)"></i> عام</h3></div>
        <div class="card-body">
          <div class="field"><label class="label">إعلان الصفحة الرئيسية</label>
            <textarea class="textarea" name="announcement" rows="2">${escapeHtml(s.announcement || '')}</textarea></div>
          <div class="field"><label class="label">حالة التسجيل</label>
            <select class="select" name="allow_registration">
              <option value="1" ${s.allow_registration === '1' ? 'selected' : ''}>مفتوح</option>
              <option value="0" ${s.allow_registration === '0' ? 'selected' : ''}>مغلق</option>
            </select></div>
        </div></div>

      <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-floppy-disk"></i> حفظ الإعدادات</button>
    </form>

    <div class="section-title"><i class="fa-solid fa-tags"></i> الأثمنة حسب القسم</div>
    <div class="card"><div class="card-body flush">
      ${cats.map((c) => `<div class="list-item" style="cursor:default">
        <div class="list-item-main"><strong>${escapeHtml(c.name)}</strong>
          <span class="tiny muted">${escapeHtml(c.slug)}</span></div>
        <div class="flex gap-1 items-center">
          <input class="input" style="width:120px" type="number" min="0" step="500" value="${c.fee}" data-fee="${c.id}">
          <button class="btn btn-ghost btn-sm" data-save-fee="${c.id}"><i class="fa-solid fa-check"></i></button>
        </div>
      </div>`).join('')}
    </div></div>
  </div>`, {
    after() {
      document.getElementById('settings-form')?.addEventListener('submit', async (e) => {
        e.preventDefault()
        const fd = new FormData(e.target)
        const payload = {}
        for (const [k, v] of fd.entries()) payload[k] = v
        try {
          await put('/admin/settings', payload)
          const r = await get('/settings')
          state.settings = r.settings
          toast('تم حفظ الإعدادات', 'success')
          navigate('/admin/settings')
        } catch (err) { toast(err.message, 'error') }
      })
      document.querySelectorAll('[data-save-fee]').forEach((b) => b.addEventListener('click', async () => {
        const input = document.querySelector(`[data-fee="${b.dataset.saveFee}"]`)
        try {
          await put(`/admin/categories/${b.dataset.saveFee}`, { fee: Number(input.value) })
          toast('تم تحديث الثمن', 'success')
          const r = await get('/settings'); state.categories = r.categories
        } catch (e) { toast(e.message, 'error') }
      }))
    },
  })
}

/* ============================ سجل العمليات ============================ */

export async function adminAudit() {
  const g = guardAdmin()
  if (g) return g
  let log = []
  try { const r = await get('/admin/audit'); log = r.log } catch (e) { return layout(`<div class="page">${errorCard(e.message)}</div>`) }

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('سجل العمليات', `${log.length} عملية`)}
    <div class="card"><div class="card-body flush">
      ${log.length ? log.map((a) => `<div class="list-item" style="cursor:default">
        <div class="avatar sm" style="background:#eef2f1;color:var(--muted)"><i class="fa-solid fa-fingerprint"></i></div>
        <div class="list-item-main"><strong>${escapeHtml(a.action)}</strong>
          <span>${escapeHtml(a.actor_name || 'النظام')} · ${escapeHtml(a.entity || '')} ${a.entity_id ? '#' + escapeHtml(a.entity_id) : ''}</span></div>
        <div class="list-item-side"><span class="time">${formatDate(a.created_at, true)}</span></div>
      </div>`).join('') : emptyState('fa-clock-rotate-left', 'السجل فارغ', '', '')}
    </div></div>
  </div>`)
}

/* ============================ إعادة توجيه ودّي ============================ */

export async function adminDelivery() { return navigate('/admin/consultations') }
export async function adminServices() { return navigate('/admin/settings') }
