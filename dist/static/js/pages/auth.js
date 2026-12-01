/* ==========================================================
   صفحات الضيف: الهبوط، الدخول، التسجيل
   ========================================================== */
import { state, post, navigate, toast, escapeHtml, layout, price, isStaffUser } from '../core.js'
import { contactBar } from '../ui.js'

export function landing() {
  const s = state.settings
  return layout(`
  ${contactBar()}
  <div class="page">
    <section class="hero" id="hero-section">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;position:relative">
        <span class="badge badge-gold"><i class="fa-solid fa-shield-halved"></i> منصة قانونية جزائرية</span>
      </div>
      <h2>استشارتك القانونية من المكتب إلى بيتك</h2>
      <p>اطرح سؤالك في القضاء الجزائي أو حماية المستهلك أو المدني أو العقاري أو شؤون الأسرة،
      ويجيبك مستشار المكتب بعد مراجعة المدير، مع مكتبة القوانين الجزائرية والعرائض ووصل حقوق قابل للتحقق.</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="#/register"><i class="fa-solid fa-user-plus"></i> أنشئ حسابك</a>
        <a class="btn btn-ghost" href="#/login"><i class="fa-solid fa-arrow-right-to-bracket"></i> تسجيل الدخول</a>
      </div>
    </section>

    <div class="stat-grid mt-3">
      ${[
        ['fa-gavel', 'أقسام قانونية', state.categories.length || 8, ''],
        ['fa-clock', 'متوسط الاستجابة', '24', 'ساعة'],
        ['fa-receipt', 'وصل حقوق موثّق', '100', '%'],
        ['fa-lock', 'سرية تامة', 'كاملة', ''],
      ].map(([ic, k, v, u]) => `<div class="stat-card gold">
        <div class="k"><i class="fa-solid ${ic}" style="color:var(--gold-500);margin-inline-end:4px"></i>${k}</div>
        <div class="v">${v} <small>${u}</small></div></div>`).join('')}
    </div>

    <h3 class="section-title mt-3"><i class="fa-solid fa-layer-group"></i> الأقسام والأثمنة</h3>
    <div class="cat-grid">
      ${(state.categories.length ? state.categories : []).map((c) => `
        <a class="cat-card" href="#/login" style="text-decoration:none;color:inherit">
          <div class="ico"><i class="fa-solid ${c.icon || 'fa-scale-balanced'}"></i></div>
          <strong>${escapeHtml(c.name)}</strong>
          <span>${price(c.fee)}</span>
        </a>`).join('')}
    </div>

    <h3 class="section-title"><i class="fa-solid fa-list-check"></i> كيف تعمل المنصة؟</h3>
    <div class="card"><div class="card-body flush">
      ${[
        ['1', 'أنشئ حسابك', 'اسم، بريد إلكتروني، وكلمة مرور. أقل من دقيقة.'],
        ['2', 'اطرح استشارتك', 'اختر القسم، اشرح حالتك بالتفصيل، وحدّد درجة الاستعجال.'],
        ['3', 'يجيبك مستشار المكتب', 'المستشار يكتب الجواب، والمدير يراجعه ويحدد الأتعاب ويقرر الدفع.'],
        ['4', 'أدِّ الأتعاب واستلم الوصل', 'بعد تأكيد الدفع يصلك الرد ويصدر وصل حقوق برقم تحقق.'],
      ].map(([n, t, d]) => `<div class="list-item" style="cursor:default">
        <div class="avatar" style="background:var(--green-100);color:var(--green-700)">${n}</div>
        <div class="list-item-main"><strong>${t}</strong><span>${escapeHtml(d)}</span></div>
      </div>`).join('')}
    </div></div>

    <h3 class="section-title"><i class="fa-solid fa-star"></i> خدمات المكتب</h3>
    <div class="card"><div class="card-body">
      <div class="list" style="gap:12px">
        ${[
          ['fa-book-open', 'مكتبة القوانين الجزائرية', 'قانون الإجراءات الجزائية، حماية المستهلك، قمع الغش، المدني وأكثر.', '#/laws'],
          ['fa-file-signature', 'تحرير العرائض', 'قوالب جاهزة للشكاوى والمطالبات مع تعديل بياناتك.', '#/petitions'],
          ['fa-receipt', 'وصل الحقوق', 'سند أداء مرقّم وقابل للتحقق.', '#/verify'],
          ['fa-users-rectangle', 'فريق المكتب', 'تعرّف على مستشاري المكتب وتخصصاتهم.', '#/directory'],
        ].map(([ic, t, d, href]) => `<a href="${href}" class="flex items-center gap-1" style="color:inherit;padding:10px 0;border-bottom:1px solid var(--line)">
          <div class="cat-card" style="padding:9px;border:none;background:var(--green-50);width:38px;height:38px;display:grid;place-items:center;flex:0 0 auto">
            <i class="fa-solid ${ic}" style="color:var(--green-700)"></i></div>
          <div style="flex:1"><strong style="font-size:13.5px;display:block">${t}</strong>
          <span class="tiny muted">${escapeHtml(d)}</span></div>
          <i class="fa-solid fa-chevron-left tiny muted"></i></a>`).join('')}
      </div>
    </div></div>

    <div class="card mt-2"><div class="card-body">
      <div class="flex items-center gap-1 mb-1"><i class="fa-solid fa-building-columns" style="color:var(--gold-500)"></i>
        <strong style="font-size:13.5px">${escapeHtml(s.office_name || 'المكتب')}</strong></div>
      <p class="small muted" style="line-height:1.9">
        ${escapeHtml(s.office_address || '')}<br>
        <i class="fa-solid fa-phone tiny"></i> <span dir="ltr">${escapeHtml(s.office_phone || '')}</span>
        ${s.office_phone2 ? `&nbsp;·&nbsp; <span dir="ltr">${escapeHtml(s.office_phone2)}</span>` : ''}<br>
        <i class="fa-solid fa-clock tiny"></i> ${escapeHtml(s.office_hours || '')}
      </p>
      <div class="flex gap-1 mt-2 wrap">
        <a class="btn btn-ghost btn-sm" href="tel:${escapeHtml(s.office_phone || '')}"><i class="fa-solid fa-phone"></i> اتصال</a>
        ${s.office_whatsapp ? `<a class="btn btn-ghost btn-sm" href="https://wa.me/${String(s.office_whatsapp).replace(/[^0-9]/g, '')}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> واتساب</a>` : ''}
        <a class="btn btn-ghost btn-sm" href="#/verify"><i class="fa-solid fa-shield-check"></i> تحقق من وصل</a>
      </div>
    </div></div>
  </div>`)
}

export function login() {
  return {
    html: layout(`
    ${contactBar()}
    <div class="page" style="max-width:460px">
      <div class="card">
        <div class="card-body" style="padding:26px 22px">
          <div style="text-align:center;margin-bottom:18px">
            <div class="brand-seal" style="margin:0 auto 12px;width:56px;height:56px;font-size:24px">
              <i class="fa-solid fa-scale-balanced"></i></div>
            <h2 style="font-size:19px">تسجيل الدخول</h2>
            <p class="small muted">${escapeHtml(state.settings.office_short || 'استشارة الجزائر')}</p>
          </div>
          <form id="login-form" novalidate>
            <div class="field">
              <label class="label" for="email">البريد الإلكتروني</label>
              <input class="input" id="email" name="email" type="email" dir="ltr" placeholder="admin@istishara.dz" required autocomplete="username">
            </div>
            <div class="field">
              <label class="label" for="password">كلمة المرور</label>
              <input class="input" id="password" name="password" type="password" placeholder="••••••••" required autocomplete="current-password">
            </div>
            <div id="login-err"></div>
            <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-arrow-right-to-bracket"></i> دخول</button>
          </form>
          <div class="divider"></div>
          <p class="tiny muted" style="text-align:center;line-height:1.9">
            يمكنك الدخول ببريدك المسجل أو ببريد Gmail المرتبط بحسابك.
          </p>
          <a class="btn btn-ghost btn-block btn-sm mt-2" href="#/register"><i class="fa-solid fa-user-plus"></i> إنشاء حساب جديد</a>
        </div>
      </div>
    </div>`, {
      after() {
        const form = document.getElementById('login-form')
        form.addEventListener('submit', async (e) => {
          e.preventDefault()
          const fd = new FormData(form)
          const btn = form.querySelector('[type="submit"]')
          const err = document.getElementById('login-err')
          err.innerHTML = ''
          btn.disabled = true
          btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> جارٍ الدخول…'
          try {
            const res = await post('/auth/login', { email: fd.get('email'), password: fd.get('password') })
            state.user = res.user
            toast('مرحباً ' + res.user.name, 'success')
            navigate('/')
          } catch (er) {
            err.innerHTML = `<div class="alert alert-danger" style="font-size:12.5px;margin-bottom:10px">
              <i class="fa-solid fa-circle-exclamation"></i><div>${escapeHtml(er.message)}</div></div>`
          } finally {
            btn.disabled = false
            btn.innerHTML = '<i class="fa-solid fa-arrow-right-to-bracket"></i> دخول'
          }
        })
      },
    }),
  }
}

export function register() {
  return {
    html: layout(`
    ${contactBar()}
    <div class="page" style="max-width:520px">
      <div class="card">
        <div class="card-body" style="padding:26px 22px">
          <h2 style="font-size:19px;margin-bottom:4px">إنشاء حساب جديد</h2>
          <p class="small muted mb-3">سجّل لطرح استشارتك ومتابعتها.</p>
          <form id="reg-form" novalidate>
            <div class="field">
              <label class="label" for="name">الاسم الكامل <span class="req">*</span></label>
              <input class="input" id="name" name="name" placeholder="الاسم واللقب" required maxlength="120">
            </div>
            <div class="field">
              <label class="label" for="email">البريد الإلكتروني <span class="req">*</span></label>
              <input class="input" id="email" name="email" type="email" dir="ltr" placeholder="you@example.com" required autocomplete="username">
            </div>
            <div class="field">
              <label class="label" for="gmail">بريد Gmail (اختياري)</label>
              <input class="input" id="gmail" name="googleEmail" type="email" dir="ltr" placeholder="you@gmail.com">
              <div class="help">إن أضفته، يمكنك الدخول به لاحقاً بعد موافقة المدير.</div>
            </div>
            <div class="row-2">
              <div class="field">
                <label class="label" for="phone">الهاتف</label>
                <input class="input" id="phone" name="phone" dir="ltr" placeholder="0550 12 34 56">
              </div>
              <div class="field">
                <label class="label" for="city">الولاية</label>
                <input class="input" id="city" name="city" placeholder="الجزائر، وهران، قسنطينة…">
              </div>
            </div>
            <div class="field">
              <label class="label" for="password">كلمة المرور <span class="req">*</span></label>
              <input class="input" id="password" name="password" type="password" placeholder="6 أحرف على الأقل" required autocomplete="new-password">
            </div>
            <div id="reg-err"></div>
            <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-user-plus"></i> إنشاء الحساب</button>
          </form>
          <div class="divider"></div>
          <a class="btn btn-ghost btn-block btn-sm" href="#/login">لدي حساب — دخول</a>
        </div>
      </div>
    </div>`, {
      after() {
        const form = document.getElementById('reg-form')
        form.addEventListener('submit', async (e) => {
          e.preventDefault()
          const fd = new FormData(form)
          const btn = form.querySelector('[type="submit"]')
          const err = document.getElementById('reg-err')
          err.innerHTML = ''
          btn.disabled = true
          btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> جارٍ الإنشاء…'
          try {
            const res = await post('/auth/register', {
              name: fd.get('name'), email: fd.get('email'), password: fd.get('password'),
              phone: fd.get('phone'), city: fd.get('city'), googleEmail: fd.get('googleEmail'),
            })
            state.user = res.user
            toast('تم إنشاء حسابك بنجاح', 'success')
            navigate('/')
          } catch (er) {
            err.innerHTML = `<div class="alert alert-danger" style="font-size:12.5px;margin-bottom:10px">
              <i class="fa-solid fa-circle-exclamation"></i><div>${escapeHtml(er.message)}</div></div>`
          } finally {
            btn.disabled = false
            btn.innerHTML = '<i class="fa-solid fa-user-plus"></i> إنشاء الحساب'
          }
        })
      },
    }),
  }
}
