import React, { useEffect, useState } from 'react'
import { Link } from '../lib/core.jsx'
import { useAuth } from '../lib/auth.jsx'
import {
  auth, googleProvider, signInWithPopup, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, sendPasswordResetEmail
} from '../lib/firebase.js'
import { myOrders, listWishlist, getProduct, updateUserProfile, storeOfOwner, when, removeWish, listStores } from '../lib/db.js'
import { primaryProductImage } from '../lib/productImages.js'
import * as I from '../components/Icons.jsx'

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.4 5.4 2.5 13.2l7.8 6.1C12.2 13.1 17.6 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-2.8-.4-4.1H24v8.4h12.5c-.3 2.1-1.7 5.2-4.9 7.3l7.6 5.9c4.4-4.1 6.9-10.1 6.9-17.5z" />
    <path fill="#FBBC05" d="M10.3 28.7A14.6 14.6 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.5 10.8l7.8-6.1z" />
    <path fill="#34A853" d="M24 48c6.2 0 11.5-2 15.2-5.6l-7.6-5.9c-2 1.4-4.7 2.4-7.6 2.4-6.4 0-11.8-3.6-13.7-8.8l-7.8 6.1C6.4 42.6 14.6 48 24 48z" />
  </svg>
)

const fmtErr = (code) => ({
  'auth/invalid-credential': 'البريد أو كلمة المرور غير صحيحة.',
  'auth/wrong-password': 'كلمة المرور غير صحيحة.',
  'auth/user-not-found': 'لا يوجد حساب بهذا البريد — أنشئ حساباً جديداً.',
  'auth/email-already-in-use': 'هذا البريد مسجّل مسبقاً — سجّل الدخول.',
  'auth/weak-password': 'كلمة المرور قصيرة، استخدم 6 أحرف على الأقل.',
  'auth/invalid-email': 'صيغة البريد الإلكتروني غير صحيحة.',
  'auth/popup-closed-by-user': 'أُغلقت نافذة الدخول قبل الإكمال.',
  'auth/operation-not-allowed': 'تسجيل الدخول بهذه الطريقة غير مُفعّل في مشروع Firebase.',
  'auth/unauthorized-domain': 'النطاق الحالي غير مصرّح به في Firebase Authentication.'
}[code] || 'تعذّر إتمام العملية، حاول مرة أخرى.')

/* ───────────────────────── auth card ───────────────────────── */
function AuthCard({ onDone }) {
  const [mode, setMode] = useState('signin')   // signin | signup
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')

  const run = async (fn) => {
    setBusy(true); setErr(''); setOk('')
    try { await fn(); onDone && onDone() }
    catch (e) { setErr(fmtErr(e?.code) + (e?.message && !e.code ? ' — ' + e.message : '')) }
    finally { setBusy(false) }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1>أهلاً بك في سوقنا</h1>
        <p className="sub">سجّل الدخول لإتمام الشراء، متابعة طلباتك، والتقديم كتاجر.</p>

        <button className="gbtn" disabled={busy}
          onClick={() => run(() => signInWithPopup(auth, googleProvider))}>
          <GoogleIcon /> المتابعة بحساب Google
        </button>

        <div className="auth-or">أو بالبريد الإلكتروني</div>

        {err && <div className="auth-err">{err}</div>}
        {ok && <div className="auth-ok">{ok}</div>}

        <form onSubmit={(e) => {
          e.preventDefault()
          if (mode === 'signin') run(() => signInWithEmailAndPassword(auth, email.trim(), pass))
          else run(async () => {
            const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass)
            await updateUserProfile(cred.user.uid, { name: email.split('@')[0], email: email.trim(), createdAt: new Date().toISOString() })
          })
        }}>
          <label className="field"><span className="flabel">البريد الإلكتروني</span>
            <input className="input" type="email" required dir="ltr" value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          <label className="field"><span className="flabel">كلمة المرور</span>
            <input className="input" type="password" required minLength={6} dir="ltr" value={pass}
              onChange={(e) => setPass(e.target.value)} placeholder="••••••" />
          </label>

          <button className="btn btn-primary btn-block" disabled={busy} style={{ height: 46, marginTop: 4 }}>
            {busy ? 'جارٍ...' : mode === 'signin' ? 'تسجيل الدخول' : 'إنشاء حساب'}
          </button>
        </form>

        <div className="row between mt-2" style={{ fontSize: 12 }}>
          <button className="linkish" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setErr('') }}>
            {mode === 'signin' ? 'ليس لديك حساب؟ أنشئ حساباً' : 'لديك حساب؟ تسجيل الدخول'}
          </button>
          <button className="linkish" onClick={() => run(async () => {
            if (!email) throw new Error('اكتب بريدك أولاً')
            await sendPasswordResetEmail(auth, email.trim())
            setOk('أُرسل رابط إعادة التعيين إلى بريدك.')
          })}>نسيت كلمة المرور</button>
        </div>

        <p className="xs muted mt-3">
          بالمتابعة أنت توافق على شروط الاستخدام وسياسة الخصوصية. يُنشأ حسابك تلقائياً في أول دخول.
        </p>
      </div>
    </div>
  )
}

/* ───────────────────────── profile editor ───────────────────────── */
function ProfileForm({ profile, user }) {
  const yemenCities = ['صنعاء', 'عدن', 'تعز', 'الحديدة', 'إب', 'المكلا', 'ذمار', 'سيئون', 'مأرب', 'شبوة']
  const [name, setName] = useState(profile?.name || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [city, setCity] = useState(yemenCities.includes(profile?.city) ? profile.city : yemenCities[0])
  const [msg, setMsg] = useState('')
  return (
    <form className="form-grid two" onSubmit={async (e) => {
      e.preventDefault()
      await updateUserProfile(user.uid, { name, phone, city, updatedAt: new Date().toISOString() })
      setMsg('تم حفظ بياناتك ✓')
      setTimeout(() => setMsg(''), 2500)
    }}>
      <label className="field"><span className="flabel">الاسم</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field"><span className="flabel">الجوال</span>
        <input className="input" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="7xxxxxxxx" /></label>
      <label className="field"><span className="flabel">المدينة</span>
        <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>
          {yemenCities.map((c) => <option key={c}>{c}</option>)}
        </select></label>
      <label className="field"><span className="flabel">البريد (غير قابل للتعديل)</span>
        <input className="input" dir="ltr" value={user.email || ''} disabled /></label>
      <div className="row" style={{ gridColumn: '1/-1', gap: 10 }}>
        <button className="btn btn-dark" style={{ height: 42 }}>حفظ التغييرات</button>
        {msg && <span className="xs" style={{ color: 'var(--green)' }}>{msg}</span>}
      </div>
    </form>
  )
}

/* ───────────────────────── main page ───────────────────────── */
export default function Me() {
  const { user, profile, role, loading, isAdmin, isMerchant, logout } = useAuth()
  const [tab, setTab] = useState('home')
  const [orders, setOrders] = useState([])
  const [wish, setWish] = useState([])
  const [wishItems, setWishItems] = useState([])
  const [store, setStore] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!user) return
    let alive = true
    ;(async () => {
      try {
        const [o, w, s] = await Promise.all([
          myOrders(user.uid),
          listWishlist(user.uid),
          storeOfOwner(user.uid)
        ])
        if (!alive) return
        setOrders(o); setWish(w); setStore(s)
        const items = await Promise.all(w.slice(0, 20).map((id) => getProduct(id)))
        if (alive) setWishItems(items.filter(Boolean))
      } catch { /* rules / network */ }
    })()
    return () => { alive = false }
  }, [user, tab])

  if (loading && !user) {
    return <div className="container page-pad"><div className="skeleton skeleton-card" style={{ height: 180 }} /></div>
  }
  if (!user) return <div className="container page-pad"><AuthCard /></div>

  const displayName = profile?.name || user.displayName || (user.email || '').split('@')[0] || 'مستخدم سوقنا'
  const initial = displayName.trim().charAt(0)

  return (
    <div className="container page-pad" style={{ maxWidth: 900 }}>
      {/* profile head */}
      <div className="dash-top">
        <div className="avatar-lg">
          {user.photoURL ? <img src={user.photoURL} alt="" /> : initial}
        </div>
        <div className="grow" style={{ minWidth: 140 }}>
          <div className="dt-name">{displayName}</div>
          <div className="dt-sub" dir="ltr" style={{ textAlign: 'right' }}>{user.email}</div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <span className={'status-dot ' + (isAdmin ? 'active' : isMerchant ? 'published' : '')}>
            {isAdmin ? 'مدير المنصة' : isMerchant ? 'تاجر' : 'مشترٍ'}
          </span>
          {store && <Link to="/merchant" className="btn btn-primary" style={{ height: 34, fontSize: 12 }}>لوحة متجري</Link>}
          {isAdmin && <Link to="/admin" className="btn btn-ghost" style={{ height: 34, fontSize: 12 }}>لوحة الإدارة</Link>}
        </div>
      </div>

      <div className="mini-tabs mt-3">
        {[['home', 'الحساب'], ['profile', 'بياناتي'], ['orders', `طلباتي (${orders.length})`], ['wish', `مفضلتي (${wish.length})`], ['stores', 'متاجري']].map(([k, l]) => (
          <button key={k} className={'chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'home' && (
        <div className="menu-list">
          <button className="menu-row" onClick={() => setTab('profile')}>
            <span className="mr-ico"><I.User width="17" height="17" /></span> الملف الشخصي
            <span className="mr-arrow"><I.ChevronLeft width="14" height="14" /></span>
          </button>
          <button className="menu-row" onClick={() => setTab('orders')}>
            <span className="mr-ico"><I.Orders width="17" height="17" /></span> طلباتي
            {orders.length > 0 && <span className="mr-badge">{orders.length}</span>}
          </button>
          <button className="menu-row" onClick={() => setTab('wish')}>
            <span className="mr-ico"><I.Heart width="17" height="17" /></span> مفضلتي
            {wish.length > 0 && <span className="mr-badge">{wish.length}</span>}
          </button>
          <button className="menu-row" onClick={() => setTab('stores')}>
            <span className="mr-ico"><I.Grid width="17" height="17" /></span> متاجري
            <span className="mr-arrow"><I.ChevronLeft width="14" height="14" /></span>
          </button>
          <Link to="/join" className="menu-row">
            <span className="mr-ico" style={{ background: 'var(--yellow)' }}>🚀</span> انضم كتاجر وابدأ البيع
            <span className="mr-arrow"><I.ChevronLeft width="14" height="14" /></span>
          </Link>
          {isMerchant && (
            <Link to="/merchant" className="menu-row">
              <span className="mr-ico" style={{ background: 'var(--green-soft)' }}>🏪</span> لوحة تحكم المتجر
              <span className="mr-arrow"><I.ChevronLeft width="14" height="14" /></span>
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" className="menu-row">
              <span className="mr-ico" style={{ background: '#101018', color: '#fff' }}>🛡️</span> لوحة إدارة المنصة
              <span className="mr-arrow"><I.ChevronLeft width="14" height="14" /></span>
            </Link>
          )}
          <button className="menu-row" onClick={async () => { setBusy(true); await logout(); setBusy(false) }}>
            <span className="mr-ico" style={{ background: '#ffe9ea', color: 'var(--red)' }}>⏏</span> تسجيل الخروج
          </button>
        </div>
      )}

      {tab === 'profile' && <div className="form-card"><ProfileForm profile={profile} user={user} /></div>}

      {tab === 'orders' && (
        orders.length === 0
          ? <div className="empty-mini">لا توجد طلبات بعد — ابدأ التسوق من <Link to="/">الرئيسية</Link>.</div>
          : <div style={{ display: 'grid', gap: 10 }}>
            {orders.map((o) => (
              <div key={o.id} className="card" style={{ padding: 14 }}>
                <div className="row between">
                  <b style={{ fontSize: 13 }}>طلب #{String(o.id).slice(-8).toUpperCase()}</b>
                  <span className={'status-dot ' + (o.status === 'cancelled' ? 'cancelled' : 'placed')}>{o.status === 'cancelled' ? 'ملغي' : 'قيد التجهيز'}</span>
                </div>
                <div className="xs muted mt-1">{when(o.createdAt)} · {o.items?.length || 0} منتج · {(o.total || 0)} ر.ي</div>
                <div className="row mt-2" style={{ gap: 6, flexWrap: 'wrap' }}>
                  {(o.items || []).slice(0, 5).map((it, i) => (
                    <span key={i} className="chip" style={{ fontSize: 11 }}>{it.title} × {it.qty}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
      )}

      {tab === 'wish' && (
        wishItems.length === 0 ? <div className="empty-mini">قائمة المفضلة فارغة.</div> :
          <div className="grid-cards">
            {wishItems.map((p) => (
              <div key={p.id} className="card" style={{ padding: 10 }}>
                <Link to={'/p/' + p.id}><div className="ph-mini">{primaryProductImage(p) ? <img src={primaryProductImage(p)} alt={p.title || ''} loading="lazy" /> : <span>{p.emoji || '🛍️'}</span>}</div></Link>
                <div className="trunc" style={{ fontSize: 12.5, fontWeight: 700, marginTop: 6 }}>{p.title}</div>
                <div className="row between mt-1">
                  <b style={{ fontSize: 13 }}>{p.price} ر.ي</b>
                  <button className="linkish xs" onClick={async () => { await removeWish(user.uid, p.id); setWish((w) => w.filter((x) => x !== p.id)); setWishItems((it) => it.filter((x) => x.id !== p.id)) }}>إزالة</button>
                </div>
              </div>
            ))}
          </div>
      )}

      {tab === 'stores' && (
        store
          ? <div className="card" style={{ padding: 16 }}>
            <div className="row" style={{ gap: 12 }}>
              <div className="store-logo-sm">{store.logo ? <img src={store.logo} alt="" /> : (store.name || 'م').charAt(0)}</div>
              <div className="grow">
                <b>{store.name}</b>
                <div className="xs muted">{store.category || 'متجر'} · {store.city || ''} · <span className="status-dot active">نشط</span></div>
              </div>
              <Link to="/merchant" className="btn btn-primary" style={{ height: 36, fontSize: 12 }}>إدارة</Link>
            </div>
          </div>
          : <div className="empty-mini">
            لا يوجد متجر مرتبط بحسابك.
            <div className="mt-2"><Link to="/join" className="btn btn-primary">قدّم طلب انضمام كتاجر</Link></div>
          </div>
      )}
    </div>
  )
}
