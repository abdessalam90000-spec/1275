/* ==========================================================
   صفحات الزبون + صفحة الملف (تفاصيل الاستشارة) لكل الأدوار
   ========================================================== */
import {
  state, layout, get, post, put, del, navigate, toast, escapeHtml, price,
  formatDate, timeAgo, statusBadge, payBadge, modal, confirmBox,
  isStaffUser, isAdminUser, isAdvisorUser, roleLabel, refreshNotifications,
} from '../core.js'
import { pageHeader, emptyState, errorCard, guardUser, contactBar } from '../ui.js'

const STATUS_FILTERS = [
  ['all', 'الكل'], ['active', 'الجارية'], ['new', 'جديدة'], ['review', 'مراجعة'],
  ['answered', 'بانتظار الدفع'], ['paid', 'مدفوعة'], ['closed', 'مغلقة'],
]

/* ============================ الرئيسية ============================ */

export async function homePage() {
  const g = guardUser()
  if (g) return g
  if (isStaffUser()) return staffHome()
  return citizenHome()
}

async function citizenHome() {
  const s = state.settings
  let data = []
  try {
    const c = await get('/consultations')
    data = c.consultations
  } catch (e) {
    return errorCard(e.message)
  }
  const active = data.filter((c) => ['new', 'open', 'review', 'answered', 'paid', 'assigned'].includes(c.status))
  const awaitingPay = data.filter((c) => c.status === 'answered' && c.paymentStatus !== 'paid')
  const unreadTotal = data.reduce((n, c) => n + (c.unread || 0), 0)

  return layout(`
  ${contactBar()}
  <div class="page">
    <section class="hero">
      <h2>مرحباً ${escapeHtml((state.user?.name || '').split(' ')[0])}</h2>
      <p>${escapeHtml(s.announcement || 'مكتبك القانوني جاهز لمساعدتك. اطرح سؤالك وسيجيبك مستشار المكتب بعد مراجعة المدير.')}</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="#/new"><i class="fa-solid fa-plus"></i> استشارة جديدة</a>
        <a class="btn btn-ghost" href="#/laws"><i class="fa-solid fa-book-open"></i> مكتبة القوانين</a>
      </div>
    </section>

    <div class="stat-grid mt-2">
      <div class="stat-card"><div class="k">استشارات جارية</div><div class="v">${active.length}</div></div>
      <div class="stat-card gold"><div class="k">رسائل غير مقروءة</div><div class="v">${unreadTotal}</div></div>
      <div class="stat-card blue"><div class="k">بانتظار الدفع</div><div class="v">${awaitingPay.length}</div></div>
      <div class="stat-card red"><div class="k">إجمالي الاستشارات</div><div class="v">${data.length}</div></div>
    </div>

    ${awaitingPay.length ? `<div class="alert alert-warn mt-2">
      <i class="fa-solid fa-credit-card"></i>
      <div><strong>لديك ${awaitingPay.length} استشارة تم الرد عليها وبانتظار الأداء.</strong><br>
      المدير هو من يحدد المبلغ ويؤكد الدفع، وبعدها يصلك الرد النهائي.
      <br><button class="btn btn-ghost btn-sm mt-1" data-goto-first>عرض الملفات</button></div>
    </div>` : ''}

    <div class="section-title"><i class="fa-solid fa-folder-open"></i> آخر استشاراتك</div>
    <div class="card"><div class="card-body flush">
      ${data.length ? data.slice(0, 5).map(consultRow).join('')
        : emptyState('fa-file-circle-plus', 'لا توجد استشارات بعد', 'ابدأ بطرح سؤالك القانوني الأول.', '<a class="btn btn-primary btn-sm" href="#/new">تقديم استشارة</a>')}
    </div></div>

    <div class="section-title"><i class="fa-solid fa-layer-group"></i> أقسام المكتب</div>
    <div class="cat-grid">
      ${state.categories.map((c) => `<a class="cat-card" href="#/new?cat=${c.slug}" style="text-decoration:none;color:inherit">
        <div class="ico"><i class="fa-solid ${c.icon || 'fa-scale-balanced'}"></i></div>
        <strong>${escapeHtml(c.name)}</strong><span>${price(c.fee)}</span></a>`).join('')}
    </div>

    <div class="section-title"><i class="fa-solid fa-bolt"></i> خدمات سريعة</div>
    <div class="card"><div class="card-body flush">
      ${[
        ['fa-book-open', '#/laws', 'مكتبة القوانين الجزائرية', 'الإجراءات الجزائية، حماية المستهلك، المدني…'],
        ['fa-file-signature', '#/petitions', 'تحرير عريضة', 'قوالب جاهزة يمكنك تعديلها'],
        ['fa-receipt', '#/receipts', 'وصولات الحقوق', 'استرجع وانسخ وصولاتك'],
        ['fa-users-rectangle', '#/directory', 'فريق المكتب', 'تعرّف على المستشارين'],
      ].map(([ic, href, t, d]) => `<a class="list-item" href="${href}" style="color:inherit">
        <div class="cat-card" style="padding:9px;border:none;background:var(--green-50);width:36px;height:36px;display:grid;place-items:center">
          <i class="fa-solid ${ic}" style="color:var(--green-700);font-size:13px"></i></div>
        <div class="list-item-main"><strong>${t}</strong><span>${escapeHtml(d)}</span></div>
        <i class="fa-solid fa-chevron-left tiny muted"></i></a>`).join('')}
    </div></div>
  </div>`, {
    after() {
      document.querySelector('[data-goto-first]')?.addEventListener('click', () => navigate('/consultations?status=answered'))
    },
  })
}

async function staffHome() {
  const admin = isAdminUser()
  let stats = null
  let list = []
  try {
    if (admin) {
      const s = await get('/admin/stats')
      stats = s.stats
      const c = await get('/consultations?status=all')
      list = c.consultations
    } else {
      const c = await get('/consultations')
      list = c.consultations
    }
  } catch (e) {
    return errorCard(e.message)
  }

  const reviewCount = list.filter((c) => c.status === 'review').length
  const newCount = list.filter((c) => c.status === 'new').length
  const paidPool = list.filter((c) => c.status === 'paid' || c.status === 'answered').length
  const archived = list.filter((c) => ['closed', 'archived'].includes(c.status)).length

  return layout(`
  ${contactBar()}
  <div class="page">
    <section class="hero">
      <h2>${admin ? 'لوحة المدير' : 'مساحة المستشار'}</h2>
      <p>${admin
        ? 'أنت من يراجع ردود المستشارين، يحدد الأتعاب، ويقرر الدفع قبل إرسال الملف إلى الزبون.'
        : 'استلم الاستشارات الجديدة، اكتب الرد، ثم أرسله للمدير للمراجعة والاعتماد.'}</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="#/consultations"><i class="fa-solid fa-inbox"></i> الاستشارات</a>
        ${admin ? '<a class="btn btn-ghost" href="#/admin/users"><i class="fa-solid fa-users"></i> الحسابات</a>' : ''}
      </div>
    </section>

    <div class="stat-grid mt-2">
      ${admin ? `
        <div class="stat-card"><div class="k">استشارات مفتوحة</div><div class="v">${stats.openCons}</div></div>
        <div class="stat-card gold"><div class="k">بانتظار المراجعة</div><div class="v">${stats.reviewCons}</div></div>
        <div class="stat-card blue"><div class="k">بانتظار الدفع</div><div class="v">${stats.answeredCons}</div></div>
        <div class="stat-card red"><div class="k">المداخيل المؤكدة</div><div class="v">${price(stats.revenue)}</div></div>
      ` : `
        <div class="stat-card"><div class="k">ملفات متاحة</div><div class="v">${newCount + paidPool}</div></div>
        <div class="stat-card gold"><div class="k">جديدة</div><div class="v">${newCount}</div></div>
        <div class="stat-card blue"><div class="k">مدفوعة للمعالجة</div><div class="v">${paidPool}</div></div>
        <div class="stat-card red"><div class="k">مؤرشفة</div><div class="v">${archived}</div></div>
      `}
    </div>

    ${admin && reviewCount ? `<div class="alert alert-warn mt-2">
      <i class="fa-solid fa-hourglass-half"></i>
      <div><strong>${reviewCount} رد بانتظار مراجعتك.</strong> راجع النص، حدّد الأتعاب، ثم اعتمد الإرسال.
      <br><a class="btn btn-ghost btn-sm mt-1" href="#/admin/consultations">فتح قائمة المراجعة</a></div>
    </div>` : ''}

    <div class="section-title"><i class="fa-solid fa-list-check"></i> ${admin ? 'أحدث الملفات' : 'الملفات المتاحة لك'}</div>
    <div class="card"><div class="card-body flush">
      ${list.length ? list.slice(0, 8).map(consultRow).join('')
        : emptyState('fa-inbox', 'لا توجد ملفات', 'ستظهر هنا الاستشارات التي تخصك.', '')}
    </div></div>

    ${admin ? `<div class="section-title"><i class="fa-solid fa-shield-halved"></i> إدارة سريعة</div>
    <div class="card"><div class="card-body flush">
      ${[
        ['fa-users', '#/admin/users', 'إدارة الحسابات', 'تعديل، تجميد، حذف، تغيير النوع، ربط البريد'],
        ['fa-book', '#/admin/laws', 'القوانين الجزائرية', 'إضافة وتصحيح المواد القانونية'],
        ['fa-file-signature', '#/admin/petitions', 'العرائض', 'مراجعة وإدارة العرائض'],
        ['fa-gear', '#/admin/settings', 'الإعدادات', 'هاتف الشركة، العنوان، الأثمنة، العملة'],
      ].map(([ic, href, t, d]) => `<a class="list-item" href="${href}" style="color:inherit">
        <div class="cat-card" style="padding:9px;border:none;background:var(--green-50);width:36px;height:36px;display:grid;place-items:center">
          <i class="fa-solid ${ic}" style="color:var(--green-700);font-size:13px"></i></div>
        <div class="list-item-main"><strong>${t}</strong><span>${escapeHtml(d)}</span></div>
        <i class="fa-solid fa-chevron-left tiny muted"></i></a>`).join('')}
    </div></div>` : ''}
  </div>`)
}

function consultRow(c) {
  return `<a class="list-item" href="#/c/${c.id}" style="color:inherit">
    <div class="avatar sm" style="background:var(--green-100);color:var(--green-700)">
      <i class="fa-solid ${c.category?.icon || 'fa-folder'}"></i></div>
    <div class="list-item-main">
      <strong>${escapeHtml(c.subject)}</strong>
      <span>${escapeHtml(c.code)} · ${escapeHtml(c.category?.name || '')} · ${timeAgo(c.lastMessageAt || c.createdAt)}</span>
    </div>
    <div class="list-item-side">
      ${c.unread ? `<span class="badge badge-red">${c.unread} جديد</span>` : ''}
      ${statusBadge(c.status)}
    </div>
  </a>`
}

/* ============================ استشارة جديدة ============================ */

export async function newConsultation({ query }) {
  const g = guardUser()
  if (g) return g
  const cats = state.categories
  const preselected = cats.find((c) => c.slug === query?.cat)

  return {
    html: layout(`
    ${contactBar()}
    <div class="page">
      ${pageHeader('استشارة قانونية جديدة', 'املأ التفاصيل بدقة ليصل ملفك للمستشار المختص.')}
      <div class="alert alert-info">
        <i class="fa-solid fa-shield-halved"></i>
        <div><strong>سرية تامة.</strong> ما تكتبه هنا لا يُطّلع عليه إلا فريق المكتب المكلف بملفك.</div>
      </div>
      <form id="new-cons-form" novalidate>
        <div class="card"><div class="card-body">
          <label class="label">القسم القانوني <span class="req">*</span></label>
          <div class="cat-grid" id="cat-grid">
            ${cats.map((c) => `<button type="button" class="cat-card ${preselected?.id === c.id ? 'selected' : ''}" data-cat="${c.id}">
              <div class="ico"><i class="fa-solid ${c.icon || 'fa-scale-balanced'}"></i></div>
              <strong>${escapeHtml(c.name)}</strong><span>${price(c.fee)}</span></button>`).join('')}
          </div>
          <input type="hidden" name="categoryId" id="categoryId" value="${preselected?.id || ''}">

          <div class="field mt-2">
            <label class="label" for="subject">موضوع الاستشارة <span class="req">*</span></label>
            <input class="input" id="subject" name="subject" placeholder="مثال: منتوج فاسد رفض البائع إرجاعه" required maxlength="160">
          </div>

          <div class="field">
            <label class="label" for="body">تفاصيل الحالة <span class="req">*</span></label>
            <textarea class="textarea" id="body" name="body" rows="7" required maxlength="6000"
              placeholder="اشرح الوقائع: التواريخ، الأطراف، الوثائق المتوفرة، وما تريد معرفته بالتحديد…"></textarea>
            <div class="help"><span id="body-count">0</span> / 6000 حرف.</div>
          </div>

          <div class="field">
            <label class="label" for="priority">درجة الاستعجال</label>
            <select class="select" id="priority" name="priority">
              <option value="normal">عادية — رد خلال 48 ساعة</option>
              <option value="high">مرتفعة — رد خلال 24 ساعة</option>
              <option value="urgent">مستعجلة — أولوية قصوى</option>
            </select>
          </div>

          <label class="flex items-start gap-1 small" style="cursor:pointer">
            <input type="checkbox" id="agree" checked style="margin-top:4px">
            <span>أقرّ بصحة المعطيات، وأوافق على معالجة بياناتي لأغراض الاستشارة فقط.</span>
          </label>
          <div id="new-err"></div>
        </div></div>

        <div class="card"><div class="card-body flex between items-center wrap gap-1">
          <div>
            <div class="tiny muted">الأتعاب التقديرية (يحددها المدير بعد المراجعة)</div>
            <div style="font-size:20px;font-weight:800" id="fee-preview">${preselected ? price(preselected.fee) : '—'}</div>
          </div>
          <button class="btn btn-primary" type="submit" id="submit-cons"><i class="fa-solid fa-paper-plane"></i> إرسال الاستشارة</button>
        </div></div>
      </form>
    </div>`, {
      after() {
        const grid = document.getElementById('cat-grid')
        const hidden = document.getElementById('categoryId')
        const fee = document.getElementById('fee-preview')
        const body = document.getElementById('body')
        const counter = document.getElementById('body-count')
        body.addEventListener('input', () => { counter.textContent = body.value.length })
        grid.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-cat]')
          if (!btn) return
          grid.querySelectorAll('.cat-card').forEach((b) => b.classList.remove('selected'))
          btn.classList.add('selected')
          hidden.value = btn.dataset.cat
          const cat = cats.find((c) => String(c.id) === btn.dataset.cat)
          fee.textContent = cat ? price(cat.fee) : '—'
        })

        const form = document.getElementById('new-cons-form')
        form.addEventListener('submit', async (e) => {
          e.preventDefault()
          const errBox = document.getElementById('new-err')
          errBox.innerHTML = ''
          const fd = new FormData(form)
          if (!hidden.value) { errBox.innerHTML = '<div class="err-text">اختر القسم القانوني أولاً</div>'; return }
          if (!document.getElementById('agree').checked) { errBox.innerHTML = '<div class="err-text">يجب الموافقة على المعالجة</div>'; return }
          const btn = document.getElementById('submit-cons')
          btn.disabled = true
          btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> جارٍ الإرسال…'
          try {
            const res = await post('/consultations', {
              categoryId: Number(hidden.value),
              subject: fd.get('subject'),
              body: fd.get('body'),
              priority: fd.get('priority'),
            })
            toast('تم إرسال استشارتك بنجاح', 'success')
            navigate('/c/' + res.consultation.id)
          } catch (err) {
            errBox.innerHTML = `<div class="alert alert-danger" style="font-size:12.5px"><i class="fa-solid fa-circle-exclamation"></i><div>${escapeHtml(err.message)}</div></div>`
            btn.disabled = false
            btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> إرسال الاستشارة'
          }
        })
      },
    }),
  }
}

/* ============================ قائمة الاستشارات ============================ */

export async function consultations({ query }) {
  const g = guardUser()
  if (g) return g
  const status = query?.status || 'all'
  const staff = isStaffUser()
  const filters = staff
    ? [...STATUS_FILTERS, ['archive', 'الأرشيف']]
    : STATUS_FILTERS

  let list = []
  try {
    const res = await get('/consultations' + (status !== 'all' ? `?status=${status}` : ''))
    list = res.consultations
  } catch (e) {
    return layout(`<div class="page">${errorCard(e.message)}</div>`)
  }

  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('الاستشارات', `${list.length} ملف`, staff
      ? '<a class="btn btn-primary btn-sm" href="#/archive"><i class="fa-solid fa-box-archive"></i> الأرشيف</a>'
      : '<a class="btn btn-primary btn-sm" href="#/new"><i class="fa-solid fa-plus"></i> جديدة</a>')}
    <div class="chips-scroll">
      ${filters.map(([k, l]) => `<a class="chip ${status === k ? 'active' : ''}" href="#/consultations?status=${k}">${l}</a>`).join('')}
    </div>
    <div class="card"><div class="card-body flush">
      ${list.length ? list.map(consultRow).join('')
        : emptyState('fa-inbox', 'لا توجد استشارات', 'لم يتم العثور على ملفات في هذا التصنيف.',
          '<a class="btn btn-primary btn-sm" href="#/new">تقديم استشارة</a>')}
    </div></div>
  </div>`)
}

/* ============================ الأرشيف ============================ */

export async function archivePage() {
  const g = guardUser()
  if (g) return g
  let list = []
  try {
    const res = await get('/consultations?status=archive')
    list = res.consultations
  } catch (e) {
    return layout(`<div class="page">${errorCard(e.message)}</div>`)
  }
  return layout(`
  ${contactBar()}
  <div class="page">
    ${pageHeader('الأرشيف', 'الملفات المغلقة والمؤرشفة')}
    <div class="card"><div class="card-body flush">
      ${list.length ? list.map(consultRow).join('')
        : emptyState('fa-box-archive', 'الأرشيف فارغ', 'الملفات المغلقة ستظهر هنا.', '')}
    </div></div>
  </div>`)
}

/* ============================ تفاصيل الملف ============================ */

export async function consultationDetail({ params }) {
  const g = guardUser()
  if (g) return g
  const id = Number(params.id)
  let data
  try {
    data = await get(`/consultations/${id}`)
  } catch (e) {
    return layout(`<div class="page">${errorCard(e.message, false)}<a class="btn btn-ghost" href="#/consultations">رجوع</a></div>`)
  }

  const c = data.consultation
  const staff = isStaffUser()
  const admin = isAdminUser()
  const advisor = isAdvisorUser()
  const isOwner = c.client?.id === state.user.id
  const canPay = isOwner && c.status === 'answered' && c.paymentStatus !== 'paid'
  const drafts = (data.messages || []).filter((m) => m.visibility === 'staff' && !m.deleted)

  const timeline = [
    ['إنشاء الاستشارة', c.createdAt],
    ...(c.answeredAt ? [['رد المستشار', c.answeredAt]] : []),
    ...(c.sentAt ? [['اعتماد المدير وإرسال الرد', c.sentAt]] : []),
    ...(c.closedAt ? [['إغلاق الملف', c.closedAt]] : []),
  ]

  return {
    html: layout(`
    ${contactBar()}
    <div class="page">
      <div class="flex between items-center gap-1 mb-2 wrap">
        <a class="btn btn-ghost btn-sm" href="#/consultations"><i class="fa-solid fa-arrow-right"></i> رجوع</a>
        <div class="flex gap-1 wrap">
          <a class="btn btn-primary btn-sm" href="#/chat/${c.id}"><i class="fa-regular fa-comments"></i> المحادثة</a>
          ${isOwner ? `<a class="btn btn-gold btn-sm" href="#/receipt/cons/${c.id}"><i class="fa-solid fa-receipt"></i> الوصل</a>` : ''}
          ${staff ? `<a class="btn btn-ghost btn-sm" href="#/receipt/cons/${c.id}"><i class="fa-solid fa-receipt"></i> الوصل</a>` : ''}
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div class="avatar sm" style="background:var(--green-100);color:var(--green-700)"><i class="fa-solid ${c.category?.icon || 'fa-folder'}"></i></div>
          <div class="grow" style="min-width:0">
            <h3 style="font-size:15px">${escapeHtml(c.subject)}</h3>
            <div class="tiny muted">${escapeHtml(c.code)} · ${escapeHtml(c.category?.name || '')}</div>
          </div>
          ${statusBadge(c.status)}
        </div>
        <div class="card-body">
          <div class="row-2">
            <div class="receipt-row"><span class="k">الأولوية</span><span class="v">${escapeHtml(c.priorityLabel)}</span></div>
            <div class="receipt-row"><span class="k">حالة الدفع</span><span class="v">${payBadge(c.paymentStatus)}</span></div>
            <div class="receipt-row"><span class="k">المستشار المكلّف</span><span class="v">${c.advisor ? escapeHtml(c.advisor.name) : 'غير معيّن'}</span></div>
            <div class="receipt-row"><span class="k">الأتعاب</span><span class="v">${escapeHtml(c.feeLabel)}</span></div>
          </div>
          ${staff ? `<div class="receipt-row"><span class="k">الزبون</span><span class="v">${escapeHtml(c.client?.name || '')} — <span dir="ltr">${escapeHtml(c.client?.phone || c.client?.email || '')}</span></span></div>` : ''}
          <div class="divider"></div>
          <div class="tiny muted mb-1">تفاصيل الحالة</div>
          <p style="font-size:14px;line-height:1.9;white-space:pre-wrap">${escapeHtml(c.body)}</p>
        </div>
      </div>

      ${canPay ? paymentCard(c, data.payment) : ''}

      ${c.paymentStatus === 'paid' || c.paymentStatus === 'waived' ? `<div class="alert alert-success">
        <i class="fa-solid fa-circle-check"></i>
        <div><strong>${c.paymentStatus === 'waived' ? 'الملف معفى من الأتعاب.' : 'تم تأكيد الدفع.'}</strong>
        وصل الحقوق جاهز — يمكنك نسخه أو التحقق منه.
        <br><a class="btn btn-gold btn-sm mt-1" href="#/receipt/cons/${c.id}"><i class="fa-solid fa-receipt"></i> عرض الوصل</a></div>
      </div>` : ''}

      ${c.status === 'answered' ? `<div class="alert alert-warn">
        <i class="fa-solid fa-hourglass-half"></i>
        <div><strong>الرد جاهز لكنه محجوز حتى تأكيد الدفع.</strong> المدير يراجع الملف ويقرر الدفع، ثم يصبح الرد مرئياً لك.</div>
      </div>` : ''}

      ${staff && drafts.length ? `<div class="card">
        <div class="card-head"><h3><i class="fa-solid fa-eye-slash" style="color:var(--gold-500)"></i> مسودات الرد (لا يراها الزبون)</h3></div>
        <div class="card-body">
          ${drafts.map((m) => `<div class="detail-box" style="margin-bottom:10px">
            <div class="tiny muted mb-1">${escapeHtml(m.senderName)} · ${formatDate(m.createdAt, true)}</div>
            <div style="white-space:pre-wrap;line-height:1.9">${escapeHtml(m.body)}</div>
          </div>`).join('')}
        </div></div>` : ''}

      ${staff ? staffPanel(c, data) : ''}

      <div class="card"><div class="card-head"><h3><i class="fa-solid fa-clock-rotate-left" style="color:var(--green-500)"></i> المسار الزمني</h3></div>
        <div class="card-body">
          ${timeline.map(([t, d], i) => `<div class="flex gap-1" style="margin-bottom:12px">
            <div style="flex:0 0 auto;display:flex;flex-direction:column;align-items:center">
              <div style="width:9px;height:9px;border-radius:50%;background:${i === timeline.length - 1 ? 'var(--gold-500)' : 'var(--green-500)'};margin-top:6px"></div>
              ${i < timeline.length - 1 ? '<div style="width:2px;flex:1;background:var(--line);margin:3px 0"></div>' : ''}
            </div>
            <div style="padding-bottom:4px"><strong style="font-size:13px">${escapeHtml(t)}</strong>
            <div class="tiny muted">${formatDate(d, true)}</div></div>
          </div>`).join('')}
        </div></div>

      ${c.rating ? `<div class="card"><div class="card-body">
        <div class="flex items-center gap-1"><span class="tiny muted">تقييم الزبون:</span>
        ${[1, 2, 3, 4, 5].map((n) => `<i class="fa-solid fa-star" style="color:${n <= c.rating ? '#c9a227' : '#dfe6e4'};font-size:13px"></i>`).join('')}</div>
        ${c.feedback ? `<p class="small muted mt-1">"${escapeHtml(c.feedback)}"</p>` : ''}
      </div></div>` : ''}
    </div>`, {
      after() { bindDetail(c, data) },
    }),
  }
}

/* ------------------------------ بطاقة الدفع ------------------------------ */

function paymentCard(c, p) {
  return `<div class="card"><div class="card-head"><h3><i class="fa-solid fa-credit-card" style="color:var(--gold-500)"></i> أداء الأتعاب</h3>
    <span class="hint">${escapeHtml(c.feeLabel)}</span></div>
    <div class="card-body">
      <div class="alert alert-info" style="font-size:12.5px">
        <i class="fa-solid fa-building-columns"></i>
        <div><strong>${escapeHtml(p.bank)}</strong><br>
        الحساب: <span dir="ltr">${escapeHtml(p.account)}</span><br>
        ${p.iban ? `RIB/IBAN: <span dir="ltr">${escapeHtml(p.iban)}</span><br>` : ''}
        صاحب الحساب: ${escapeHtml(p.holder)}<br>
        <span class="tiny">${escapeHtml(p.note)}</span></div>
      </div>
      <form id="pay-notify-form">
        <div class="field">
          <label class="label">مرجع العملية أو ملاحظة الدفع</label>
          <input class="input" id="pay-ref" dir="ltr" placeholder="مثال: تحويل بنكي رقم 123456">
        </div>
        <button class="btn btn-gold btn-block" type="submit"><i class="fa-solid fa-check-double"></i> أرسلت الدفع — إعلام المكتب</button>
      </form>
      <p class="help mt-1">المدير هو من يؤكد الدفع يدوياً بعد التحقق من التحويل أو الاستلام النقدي.</p>
    </div></div>`
}

/* ------------------------------ لوحة الموظف ------------------------------ */

function staffPanel(c, data) {
  const advisor = isAdvisorUser()
  const admin = isAdminUser()
  const showClaim = (advisor || admin) && !c.advisor && ['new', 'open'].includes(c.status) && c.client?.id !== state.user.id
  const showAnswer = (advisor || admin) && !['closed', 'archived', 'cancelled'].includes(c.status)

  return `
  ${showClaim ? `<div class="card"><div class="card-body flex between items-center wrap gap-1">
    <div><strong style="font-size:14px">استلم هذا الملف</strong>
    <div class="tiny muted">سيُسند إليك الملف ويصبح بإمكانك كتابة الرد.</div></div>
    <button class="btn btn-primary" data-claim="${c.id}"><i class="fa-solid fa-hand"></i> استلام</button>
  </div></div>` : ''}

  ${showAnswer ? `<div class="card"><div class="card-head">
    <h3><i class="fa-solid fa-pen-nib" style="color:var(--green-500)"></i> ${advisor ? 'اكتب ردك للمدير' : 'رد المدير للزبون'}</h3>
    <span class="hint">${advisor ? 'لن يراه الزبون قبل اعتماد المدير' : 'اعتماد مباشر'}</span></div>
    <div class="card-body">
      <textarea class="textarea" id="answer-body" rows="7" placeholder="اكتب الرد القانوني المفصّل… ${c.code}"></textarea>
      <div class="flex gap-1 mt-1 wrap">
        <button class="btn btn-primary" data-answer="${c.id}"><i class="fa-solid fa-paper-plane"></i> ${advisor ? 'إرسال للمدير' : 'إرسال للزبون'}</button>
        <button class="btn btn-ghost" data-insert-template><i class="fa-solid fa-file-lines"></i> إدراج قالب جواب</button>
      </div>
    </div></div>` : ''}

  ${admin ? adminPanel(c, data) : ''}
  `
}

function adminPanel(c, data) {
  const advisors = (data.advisors || []).filter((a) => a.role === 'advisor' || a.role === 'expert')
  return `
  <div class="card"><div class="card-head"><h3><i class="fa-solid fa-user-shield" style="color:var(--gold-500)"></i> إدارة المدير</h3></div>
    <div class="card-body">
      <div class="row-2">
        <div class="field">
          <label class="label">الأتعاب (${escapeHtml(state.settings.currency_symbol || 'د.ج')})</label>
          <input class="input" id="fee-input" type="number" min="0" step="500" value="${c.fee}">
        </div>
        <div class="field">
          <label class="label">قرار الدفع</label>
          <select class="select" id="pay-decision">
            <option value="unpaid" ${c.paymentStatus === 'unpaid' ? 'selected' : ''}>بانتظار دفع الزبون</option>
            <option value="paid" ${c.paymentStatus === 'paid' ? 'selected' : ''}>تم الدفع — تأكيد</option>
            <option value="waived" ${c.paymentStatus === 'waived' ? 'selected' : ''}>إعفاء من الأتعاب</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label class="label">طريقة الدفع</label>
        <select class="select" id="pay-method">
          <option value="cash">نقداً بالمكتب</option>
          <option value="bank_transfer">تحويل بنكي / بريدي</option>
          <option value="card">بطاقة</option>
          <option value="mobile">دفع عبر الهاتف</option>
          <option value="waived">إعفاء</option>
        </select>
      </div>
      <div class="flex gap-1 wrap mt-1">
        <button class="btn btn-gold" data-pay-decision="${c.id}"><i class="fa-solid fa-check-double"></i> تنفيذ قرار الدفع</button>
        <button class="btn btn-ghost" data-review-fee="${c.id}"><i class="fa-solid fa-stamp"></i> اعتماد الرد بالأتعاب</button>
        <button class="btn btn-ghost" data-issue-receipt="${c.id}"><i class="fa-solid fa-receipt"></i> إصدار وصل الحقوق</button>
      </div>
      <div class="divider"></div>
      <div class="row-2">
        <div class="field">
          <label class="label">إرسال الملف إلى مستشار</label>
          <select class="select" id="advisor-select">
            <option value="">— اختر —</option>
            ${advisors.map((a) => `<option value="${a.id}" ${c.advisor?.id === a.id ? 'selected' : ''}>${escapeHtml(a.name)} (${escapeHtml(roleLabel(a.role))})</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="label">تغيير الحالة</label>
          <select class="select" id="status-select">
            ${['new', 'open', 'review', 'answered', 'paid', 'assigned', 'closed', 'archived', 'cancelled'].map((s) =>
              `<option value="${s}" ${c.status === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="flex gap-1 wrap">
        <button class="btn btn-ghost btn-sm" data-assign="${c.id}"><i class="fa-solid fa-share"></i> إرسال لمستشار</button>
        <button class="btn btn-ghost btn-sm" data-set-status="${c.id}"><i class="fa-solid fa-arrow-right-arrow-left"></i> تحديث الحالة</button>
        <button class="btn btn-danger btn-sm" data-delete-cons="${c.id}"><i class="fa-solid fa-trash"></i> حذف الملف</button>
      </div>
    </div></div>`
}

/* ------------------------------ ربط الأحداث ------------------------------ */

function bindDetail(c, data) {
  const id = c.id

  document.querySelectorAll('[data-claim]').forEach((b) => b.addEventListener('click', async () => {
    try { await post(`/consultations/${id}/claim`); toast('تم استلام الملف', 'success'); navigate('/c/' + id) }
    catch (e) { toast(e.message, 'error') }
  }))

  document.querySelectorAll('[data-answer]').forEach((b) => b.addEventListener('click', async () => {
    const text = document.getElementById('answer-body')?.value || ''
    if (text.trim().length < 20) return toast('اكتب رداً واضحاً (20 حرفاً على الأقل)', 'warn')
    b.disabled = true
    try {
      if (isAdminUser()) {
        await post(`/consultations/${id}/answer`, { body: text })
        await post(`/consultations/${id}/review`, { action: 'approve', body: text })
        toast('تم إرسال الرد للزبون', 'success')
      } else {
        await post(`/consultations/${id}/answer`, { body: text })
        toast('أُرسل ردك إلى المدير للمراجعة', 'success')
      }
      navigate('/c/' + id)
    } catch (e) { toast(e.message, 'error'); b.disabled = false }
  }))

  document.querySelector('[data-insert-template]')?.addEventListener('click', () => {
    const ta = document.getElementById('answer-body')
    if (!ta) return
    ta.value += `\n\nبناءً على المعطيات المعروضة، نلفت انتباهكم إلى ما يلي:\n1) …\n2) …\n\nونوصي بـ …\n\nللتفصيل أكثر، يرجى تزويدنا بـ …`
    ta.focus()
  })

  document.querySelector('[data-pay-decision]')?.addEventListener('click', async () => {
    const decision = document.getElementById('pay-decision')?.value
    const method = document.getElementById('pay-method')?.value
    const amount = Number(document.getElementById('fee-input')?.value || c.fee)
    try {
      await post(`/consultations/${id}/payment-decision`, {
        paid: decision !== 'unpaid', method: decision === 'waived' ? 'waived' : method, amount,
      })
      toast('تم تنفيذ القرار', 'success')
      navigate('/c/' + id)
    } catch (e) { toast(e.message, 'error') }
  })

  document.querySelector('[data-review-fee]')?.addEventListener('click', async () => {
    const fee = Number(document.getElementById('fee-input')?.value || c.fee)
    const decision = document.getElementById('pay-decision')?.value
    try {
      await post(`/consultations/${id}/review`, {
        action: 'approve', fee, paymentRequired: decision === 'unpaid',
      })
      toast('تم اعتماد الرد وتحديد الأتعاب', 'success')
      navigate('/c/' + id)
    } catch (e) { toast(e.message, 'error') }
  })

  document.querySelector('[data-issue-receipt]')?.addEventListener('click', async () => {
    try {
      const r = await post('/receipts/issue', { consultationId: id })
      toast('تم إصدار الوصل ' + (r.receipt?.serial || ''), 'success')
      navigate('/receipt/' + (r.receipt?.serial || ''))
    } catch (e) { toast(e.message, 'error') }
  })

  document.querySelector('[data-assign]')?.addEventListener('click', async () => {
    const advisorId = Number(document.getElementById('advisor-select')?.value || 0)
    if (!advisorId) return toast('اختر مستشاراً', 'warn')
    try { await post(`/consultations/${id}/send-to-advisor`, { advisorId }); toast('تم إرسال الملف', 'success'); navigate('/c/' + id) }
    catch (e) { toast(e.message, 'error') }
  })

  document.querySelector('[data-set-status]')?.addEventListener('click', async () => {
    const status = document.getElementById('status-select')?.value
    try { await post(`/consultations/${id}/status`, { status }); toast('تم تحديث الحالة', 'success'); navigate('/c/' + id) }
    catch (e) { toast(e.message, 'error') }
  })

  document.querySelector('[data-delete-cons]')?.addEventListener('click', async () => {
    if (!(await confirmBox('سيتم حذف الملف وكل رسائله ومدفوعاته نهائياً. متابعة؟', { danger: true, confirmText: 'حذف نهائي' }))) return
    try { await del(`/consultations/${id}`); toast('تم حذف الملف', 'success'); navigate('/consultations') }
    catch (e) { toast(e.message, 'error') }
  })

  const payForm = document.getElementById('pay-notify-form')
  payForm?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const ref = document.getElementById('pay-ref')?.value || ''
    try {
      await post(`/consultations/${id}/messages`, {
        body: `أبلغ الزبون بأنه قام بالدفع. المرجع: ${ref || 'غير مذكور'}`,
      })
      toast('تم إعلام المكتب بالدفع', 'success')
    } catch (er) { toast(er.message, 'error') }
  })
}
