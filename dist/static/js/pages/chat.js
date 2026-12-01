/* ==========================================================
   المحادثة — بث لحظي عبر الاستقصاء، تعديل وحذف الرسائل، تنبيهات
   ========================================================== */
import {
  state, get, post, put, del, navigate, toast, escapeHtml, formatDate,
  modal, confirmBox, isStaffUser, isAdminUser, roleLabel, buzz,
} from '../core.js'
import { errorCard, guardUser } from '../ui.js'

const chat = {
  consId: null,
  messages: [],
  lastId: 0,
  timer: null,
  destroyed: false,
}

export async function chatPage({ params }) {
  const g = guardUser()
  if (g) return g
  const id = Number(params.id)
  chat.consId = id
  chat.messages = []
  chat.lastId = 0
  chat.destroyed = false

  let data
  try {
    data = await get(`/consultations/${id}`)
  } catch (e) {
    return `<div class="page">${errorCard(e.message, false)}<a class="btn btn-ghost" href="#/consultations">رجوع</a></div>`
  }
  const c = data.consultation

  return {
    html: `<div class="chat-shell">
      <header class="chat-head">
        <a class="icon-btn" href="#/c/${id}" aria-label="رجوع"><i class="fa-solid fa-arrow-right"></i></a>
        <div class="avatar">${escapeHtml((c.subject || 'م').slice(0, 2))}</div>
        <div class="chat-head-main">
          <strong>${escapeHtml(c.subject)}</strong>
          <span>${escapeHtml(c.code)} · ${escapeHtml(c.category?.name || '')}</span>
        </div>
        <span class="badge badge-gray" id="vis-badge">${isStaffUser() ? 'داخلي + عمومي' : 'محادثة'}</span>
      </header>

      <div class="chat-body" id="chat-body">
        <div class="chat-date"><span>${escapeHtml(c.code)}</span></div>
        <div id="msg-list"></div>
      </div>

      <form class="chat-compose" id="compose">
        <label class="attach-btn" title="${isStaffUser() ? 'إرسال داخلي (لا يراه الزبون)' : 'ملاحظة'}">
          <i class="fa-solid fa-lock${isAdminUser() ? '-open' : ''}"></i>
          <input type="checkbox" id="internal-toggle" hidden>
        </label>
        <textarea class="input" id="compose-input" rows="1" placeholder="اكتب رسالتك…" autocomplete="off"></textarea>
        <button class="send-btn" type="submit" id="send-btn" aria-label="إرسال"><i class="fa-solid fa-paper-plane"></i></button>
      </form>
      <div id="internal-hint" class="tiny muted" style="text-align:center;padding:2px 0 6px"></div>
    </div>`,
    after() {
      mount(data, c)
    },
  }
}

function mount(data, c) {
  const list = document.getElementById('msg-list')
  const body = document.getElementById('chat-body')
  const input = document.getElementById('compose-input')
  const form = document.getElementById('compose')
  const internalToggle = document.getElementById('internal-toggle')
  const hint = document.getElementById('internal-hint')

  chat.messages = (data.messages || []).map((m) => ({ ...m }))
  chat.lastId = chat.messages.length ? chat.messages[chat.messages.length - 1].id : 0
  renderList(list)

  const scrollBottom = (smooth = true) => {
    requestAnimationFrame(() => body.scrollTo({ top: body.scrollHeight, behavior: smooth ? 'smooth' : 'instant' }))
  }
  scrollBottom(false)

  if (internalToggle) {
    internalToggle.addEventListener('change', () => {
      hint.textContent = internalToggle.checked ? 'ستُرسل كمسودة داخلية للمدير فقط' : ''
    })
  }

  /* ---------- إرسال ---------- */
  const doSend = async (text) => {
    if (!text.trim()) return
    const internal = !!internalToggle?.checked && isStaffUser()
    const optimistic = {
      id: 'tmp' + Date.now(), body: text, mine: true, kind: 'text',
      visibility: internal ? 'staff' : 'client', createdAt: new Date().toISOString(), pending: true,
      senderName: state.user.name,
    }
    chat.messages.push(optimistic)
    renderList(list)
    scrollBottom()

    try {
      await post(`/consultations/${c.id}/messages`, { body: text, visibility: internal ? 'staff' : 'client' })
      await pull()
    } catch (e) {
      toast(e.message, 'error')
      chat.messages = chat.messages.filter((m) => m.id !== optimistic.id)
      renderList(list)
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const text = input.value
    input.value = ''
    input.style.height = 'auto'
    await doSend(text)
  })

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      form.requestSubmit()
    }
  })
  input.addEventListener('input', () => {
    input.style.height = 'auto'
    input.style.height = Math.min(input.scrollHeight, 140) + 'px'
  })

  /* ---------- استقصاء ---------- */
  const pull = async () => {
    try {
      const fresh = await get(`/consultations/${c.id}`)
      const prevCount = chat.messages.length
      const prevLast = chat.lastId
      const msgs = fresh.messages || []
      chat.messages = msgs
      const last = msgs.length ? msgs[msgs.length - 1].id : 0
      if (msgs.length !== prevCount || last !== prevLast) {
        chat.lastId = last
        renderList(list)
        const incoming = msgs.filter((m) => !m.mine && m.id > prevLast && !m.deleted)
        if (incoming.length) {
          scrollBottom()
          buzz([10, 40, 10])
          if (document.visibilityState !== 'visible' && 'Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification(incoming[incoming.length - 1].senderName || 'رسالة جديدة', {
                body: String(incoming[incoming.length - 1].body || '').slice(0, 120),
                icon: '/static/icons/icon-192.png',
                tag: 'chat-' + c.id,
              })
            } catch { /* ignore */ }
          }
        }
        if (!incoming.length) renderList(list)
      }
      await post(`/consultations/${c.id}/read`).catch(() => {})
    } catch { /* ignore */ }
  }

  chat.timer = setInterval(() => {
    if (chat.destroyed) return
    if (document.visibilityState === 'visible') pull()
    else if (!chat.paused) pull()
  }, 5000)
  post(`/consultations/${c.id}/read`).catch(() => {})

  window.__cleanupView = () => {
    chat.destroyed = true
    clearInterval(chat.timer)
  }
  window.addEventListener('istishara:new-notification', pull)
}

/* ------------------------------ العرض ------------------------------ */

function renderList(list) {
  const groups = []
  let day = ''
  for (const m of chat.messages) {
    const d = formatDate(m.createdAt)
    if (d !== day) { groups.push({ date: d }); day = d }
    groups.push(m)
  }
  list.innerHTML = groups.map((g) => {
    if (g.date) return `<div class="chat-date"><span>${escapeHtml(g.date)}</span></div>`
    return bubble(g)
  }).join('')

  list.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => editMessage(Number(b.dataset.edit))))
  list.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => removeMessage(Number(b.dataset.remove))))
}

function bubble(m) {
  if (m.deleted) {
    return `<div class="msg-row ${m.mine ? 'mine' : ''}">
      <div class="bubble" style="opacity:.6"><div class="text"><i>تم حذف هذه الرسالة</i></div></div></div>`
  }
  const internal = m.visibility === 'staff'
  const actions = (m.canEdit || m.canDelete) ? `
    <div class="msg-actions">
      ${m.canEdit ? `<button class="mini-btn" data-edit="${m.id}" title="تعديل"><i class="fa-solid fa-pen"></i></button>` : ''}
      ${m.canDelete ? `<button class="mini-btn danger" data-remove="${m.id}" title="حذف"><i class="fa-solid fa-trash"></i></button>` : ''}
    </div>` : ''

  return `<div class="msg-row ${m.mine ? 'mine' : ''}">
    ${!m.mine ? `<div class="avatar sm">${escapeHtml((m.senderName || '؟').slice(0, 1))}</div>` : ''}
    <div class="bubble ${internal ? 'internal' : ''} ${m.pending ? 'pending' : ''}">
      ${!m.mine ? `<div class="sender">${escapeHtml(m.senderName || '')} ${m.senderRole ? `<small class="tiny muted">· ${escapeHtml(roleLabel(m.senderRole))}</small>` : ''}</div>` : ''}
      ${internal ? '<div class="tiny" style="color:var(--gold-600);margin-bottom:3px"><i class="fa-solid fa-lock"></i> مسودة داخلية</div>' : ''}
      <div class="text">${escapeHtml(m.body)}</div>
      <div class="meta">
        <span>${formatDate(m.createdAt, true)}</span>
        ${m.editedAt ? '<span class="tiny">· تم التعديل</span>' : ''}
        ${m.pending ? '<i class="fa-solid fa-clock tiny"></i>' : (m.mine ? `<i class="fa-solid fa-check${m.readAt ? '-double' : ''} tiny ${m.readAt ? 'read' : ''}"></i>` : '')}
      </div>
      ${actions}
    </div>
  </div>`
}

/* ------------------------------ تعديل/حذف ------------------------------ */

function editMessage(id) {
  const m = chat.messages.find((x) => x.id === id)
  if (!m) return
  modal({
    title: 'تعديل الرسالة',
    body: `<textarea class="textarea" id="edit-body" rows="6">${escapeHtml(m.body)}</textarea>`,
    footer: `<button class="btn btn-primary" data-save>حفظ التعديل</button><button class="btn btn-ghost" data-cancel>إلغاء</button>`,
    onMount(root, close) {
      root.querySelector('[data-save]').addEventListener('click', async () => {
        const text = root.querySelector('#edit-body').value
        if (!text.trim()) return toast('الرسالة فارغة', 'warn')
        try {
          await put(`/consultations/${chat.consId}/messages/${id}`, { body: text })
          const msg = chat.messages.find((x) => x.id === id)
          if (msg) { msg.body = text; msg.editedAt = new Date().toISOString() }
          close()
          const list = document.getElementById('msg-list')
          if (list) renderList(list)
          toast('تم تعديل الرسالة', 'success')
        } catch (e) { toast(e.message, 'error') }
      })
      root.querySelector('[data-cancel]').addEventListener('click', close)
    },
  })
}

async function removeMessage(id) {
  const ok = await confirmBox('سيتم حذف الرسالة للجميع ولن تظهر بعد الآن. متابعة؟', { danger: true, confirmText: 'حذف' })
  if (!ok) return
  try {
    await del(`/consultations/${chat.consId}/messages/${id}`)
    const m = chat.messages.find((x) => x.id === id)
    if (m) { m.deleted = true; m.body = '' }
    const list = document.getElementById('msg-list')
    if (list) renderList(list)
    toast('تم حذف الرسالة', 'success')
  } catch (e) { toast(e.message, 'error') }
}

/* ------------------------------ صفحة المحادثات ------------------------------ */

export async function messagesPage() {
  const g = guardUser()
  if (g) return g
  let list = []
  try {
    const res = await get('/consultations?status=unread')
    list = res.consultations
    if (!list.length) {
      const all = await get('/consultations')
      list = all.consultations
    }
  } catch (e) {
    return errorCard(e.message)
  }
  return `<div class="page">
    <h2 style="font-size:19px;margin-bottom:12px">المحادثات</h2>
    <div class="card"><div class="card-body flush">
      ${list.length ? list.map((c) => `<a class="list-item" href="#/chat/${c.id}" style="color:inherit">
        <div class="avatar sm" style="background:var(--green-100);color:var(--green-700)">
          <i class="fa-solid ${c.category?.icon || 'fa-comments'}"></i></div>
        <div class="list-item-main"><strong>${escapeHtml(c.subject)}</strong>
          <span>${escapeHtml(c.code)} · ${escapeHtml(c.statusLabel || '')}</span></div>
        ${c.unread ? `<span class="badge badge-red">${c.unread}</span>` : ''}
      </a>`).join('') : '<div class="empty"><i class="fa-solid fa-comments"></i><strong>لا محادثات</strong><p>ابدأ باستشارة جديدة.</p></div>'}
    </div></div>
  </div>`
}
