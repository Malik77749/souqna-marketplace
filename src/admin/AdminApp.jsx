import React, { useEffect, useMemo, useState } from 'react'
import {
  getIdTokenResult,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut
} from '@firebase/auth'
import { auth, firebaseReady, missingFirebaseConfig, storageReady } from './firebase.js'
import { ADMIN_COLLECTIONS, countRecords, loadRecords, removeRecord, saveRecord } from './data.js'
import { uploadProductImage } from './storage.js'

const STORE_URL = import.meta.env.BASE_URL

function FirebaseSetup() {
  return (
    <main className="setup-screen" dir="rtl">
      <div className="setup-card">
        <div className="brand-mark">س</div>
        <span className="eyebrow">بوابة الإدارة المستقلة</span>
        <h1>الإدارة مقفلة حتى إعداد Firebase</h1>
        <p>لم يتم العثور على إعداد مشروع Firebase. لن تظهر بيانات أو أدوات إدارية قبل تهيئة المصادقة وقواعد Firestore.</p>
        <div className="setup-status"><strong>إعدادات بناء ناقصة</strong><span>{missingFirebaseConfig.map((key) => `VITE_FIREBASE_${key.replace(/[A-Z]/g, (x) => `_${x}`).toUpperCase()}`).join(' · ')}</span></div>
        <ol>
          <li>أضف قيم تطبيق Firebase إلى متغيرات البيئة في بيئة البناء، لا إلى ملفات الواجهة.</li>
          <li>فعّل تسجيل الدخول بالبريد وكلمة المرور، ثم عيّن مطالبة رمز موثوقة <code>admin: true</code> من خادم موثوق.</li>
          <li>انشر <code>firestore.rules</code> من Firebase Console أو Firebase CLI قبل فتح صلاحيات البيانات.</li>
        </ol>
        <a href={STORE_URL}>العودة إلى متجر سوقنا <span aria-hidden="true">←</span></a>
        <small>وجود هذا المسار وحده لا يمنح أي صلاحية. إعداد Firebase غير موجود حالياً.</small>
      </div>
    </main>
  )
}

function Login() {
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (error) {
      setMessage(authMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function resetPassword() {
    if (!email.trim()) return setMessage('اكتب بريدك أولاً لإرسال رابط إعادة التعيين.')
    try {
      await sendPasswordResetEmail(auth, email.trim())
      setMessage('إذا كان البريد مسجلاً، ستصلك رسالة إعادة تعيين من Firebase.')
    } catch (error) {
      setMessage(authMessage(error))
    }
  }

  return (
    <main className="login-screen" dir="rtl">
      <section className="login-card">
        <div className="brand-mark">س</div>
        <span className="eyebrow">SOUQNA · ADMIN</span>
        <h1>تسجيل دخول الإدارة</h1>
        <p>بوابة داخلية منفصلة. يمنح تسجيل الدخول وحده صلاحية الوصول بعد التحقق من دور المدير.</p>
        <form onSubmit={submit}>
          <label>البريد الإلكتروني<input type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>كلمة المرور<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <button className="primary-btn" disabled={busy}>{busy ? 'جارٍ التحقق…' : 'دخول آمن'}</button>
        </form>
        <button className="text-btn" onClick={resetPassword}>نسيت كلمة المرور؟</button>
        <Message text={message} />
        <small>تُفحص مطالبة المدير في Firebase ID token. لا يُخزّن الدور في localStorage.</small>
      </section>
    </main>
  )
}

function Message({ text }) {
  return text ? <div className="notice" role="status">{text}</div> : null
}

function authMessage(error) {
  const code = error?.code || ''
  if (code.includes('invalid-credential') || code.includes('user-not-found') || code.includes('wrong-password')) return 'تعذر التحقق من بيانات الدخول.'
  if (code.includes('too-many-requests')) return 'محاولات كثيرة؛ انتظر قليلاً ثم أعد المحاولة.'
  if (code.includes('network-request-failed')) return 'تعذر الاتصال بخدمة Firebase. تحقق من الإنترنت ثم أعد المحاولة.'
  if (code.includes('operation-not-allowed')) return 'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل في Firebase.'
  if (code.includes('unauthorized-domain')) return 'هذا النطاق غير مصرّح به في إعدادات Firebase Authentication.'
  if (code.includes('invalid-api-key') || code.includes('configuration-not-found')) return 'إعداد Firebase غير مكتمل؛ أبلغ مسؤول المتجر.'
  return 'تعذر تسجيل الدخول حالياً. تحقق من البيانات أو أعد المحاولة لاحقاً.'
}

function AdminConsole({ user, onLogout }) {
  const [active, setActive] = useState('overview')
  const [records, setRecords] = useState([])
  const [counts, setCounts] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [editor, setEditor] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(null)
  const current = ADMIN_COLLECTIONS.find((item) => item.id === active)

  const title = useMemo(() => current?.label || 'نظرة عامة', [current])

  useEffect(() => {
    if (active === 'overview') return
    setBusy(true)
    setError('')
    loadRecords(active)
      .then(setRecords)
      .catch((reason) => setError(reason?.message || 'تعذر قراءة المجموعة. تحقق من قواعد Firestore.'))
      .finally(() => setBusy(false))
  }, [active])

  useEffect(() => {
    if (active === 'overview') return undefined
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      loadRecords(active).then(setRecords).catch((reason) => setError(reason?.message || 'تعذر مزامنة البيانات.'))
    }, 30000)
    return () => window.clearInterval(timer)
  }, [active])

  useEffect(() => {
    let cancelled = false
    Promise.all(ADMIN_COLLECTIONS.slice(0, 6).map(async (item) => [item.id, await countRecords(item.id)]))
      .then((entries) => { if (!cancelled) setCounts(Object.fromEntries(entries)) })
      .catch((reason) => { if (!cancelled) setError(reason?.message || 'تعذر قراءة إحصائيات Firestore.') })
    return () => { cancelled = true }
  }, [])

  async function refresh() {
    if (active === 'overview') return
    setBusy(true)
    setError('')
    try { setRecords(await loadRecords(active)) }
    catch (reason) { setError(reason?.message || 'تعذر تحديث البيانات.') }
    finally { setBusy(false) }
  }

  async function persist() {
    try {
      const data = JSON.parse(editor.json)
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('يجب أن يكون المحتوى كائن JSON.')
      setBusy(true)
      await saveRecord(active, editor.id, data)
      setEditor(null)
      await refresh()
    } catch (reason) {
      setError(reason instanceof SyntaxError ? 'صيغة JSON غير صحيحة.' : reason?.message || 'تعذر حفظ السجل.')
    } finally { setBusy(false) }
  }

  async function chooseProductImage(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || active !== 'products') return
    setError('')
    setUploadProgress(0)
    try {
      const imageUrl = await uploadProductImage(file, editor.id, setUploadProgress)
      const product = JSON.parse(editor.json)
      setEditor({ ...editor, json: JSON.stringify({ ...product, imageUrl }, null, 2) })
    } catch (reason) {
      setError(reason?.message || 'تعذر رفع الصورة؛ تحقق من اتصال Storage وقواعده.')
    } finally {
      setUploadProgress(null)
    }
  }

  async function erase(id) {
    if (!window.confirm(`حذف السجل ${id} نهائياً من ${title}؟ لا يمكن التراجع عن الحذف.`)) return
    setBusy(true)
    setError('')
    try { await removeRecord(active, id); await refresh() }
    catch (reason) { setError(reason?.message || 'رفضت قواعد Firestore هذا الحذف.') }
    finally { setBusy(false) }
  }

  return (
    <div className="admin-shell" dir="rtl">
      <aside className="admin-side">
        <a className="admin-brand" href={STORE_URL}><span className="brand-mark small">س</span><span><b>سوقنا</b><small>إدارة المتجر</small></span></a>
        <div className="side-label">مساحة العمل</div>
        <button className={'nav-item' + (active === 'overview' ? ' selected' : '')} onClick={() => setActive('overview')}><span>◫</span> نظرة عامة</button>
        {ADMIN_COLLECTIONS.map((item) => <button key={item.id} className={'nav-item' + (active === item.id ? ' selected' : '')} onClick={() => setActive(item.id)}><span>{item.icon}</span>{item.label}</button>)}
        <div className="side-bottom">
          <a href={STORE_URL}>↗ عرض المتجر</a>
          <button onClick={onLogout}>تسجيل الخروج</button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-top"><div><span className="eyebrow">مساحة آمنة · Firebase Auth</span><h1>{title}</h1></div><div className="admin-user"><span className="status-dot" />{user.email}<button onClick={onLogout}>خروج</button></div></header>
        <div className="admin-content">
          <Message text={error} />
          {active === 'overview' ? (
            <>
              <section className="welcome-panel"><div><span className="eyebrow">لوحة سوقنا</span><h2>مرحباً بك في مساحة الإدارة</h2><p>صلاحيتك تحققت من مطالبة موثوقة في Firebase. عمليات البيانات تخضع لقواعد Firestore المنشورة.</p></div><span className="welcome-icon">س</span></section>
              <section className="stat-grid">
                {ADMIN_COLLECTIONS.slice(0, 6).map((item) => <button className="stat-card" key={item.id} onClick={() => setActive(item.id)}><span className="stat-icon">{item.icon}</span><span className="stat-label">{item.label}</span><strong>{counts[item.id] ?? '—'}</strong><small>سجل في قاعدة البيانات</small></button>)}
              </section>
              <section className="security-card"><strong>حالة الحماية</strong><span><i className="status-dot" /> تمت المصادقة والتحقق من مطالبة المدير</span><small>لا تعتمد واجهة الإدارة على حالة محلية في المتصفح. قواعد Firestore تبقى طبقة التفويض الأساسية.</small></section>
            </>
          ) : (
            <section className="data-panel">
              <div className="table-toolbar"><div><h2>{title}</h2><p>تحديث يدوي أو مزامنة تلقائية كل 30 ثانية أثناء عرض الصفحة.</p></div><div><button className="secondary-btn" onClick={refresh} disabled={busy}>تحديث الآن</button><button className="primary-btn compact" onClick={() => setEditor({ id: '', json: '{\n  \n}' })}>إضافة سجل</button></div></div>
              {busy ? <div className="empty-state">جارٍ تحميل البيانات…</div> : records.length === 0 ? <div className="empty-state"><strong>لا توجد سجلات في هذه المجموعة</strong><span>أضف سجلاً أو استورد بيانات الكتالوج بعد تهيئة مخطط Firebase.</span></div> : (
                <div className="records-list"><div className="record-head"><span>المعرّف</span><span>الاسم / المعاينة</span><span>الإجراءات</span></div>
                  {records.map((record) => <article className="record-row" key={record.id}><code>{record.id}</code><div><strong>{record.data.name || record.data.title || record.data.label || 'مستند بيانات'}</strong><pre>{JSON.stringify(record.data, null, 2).slice(0, 360)}{JSON.stringify(record.data, null, 2).length > 360 ? '…' : ''}</pre></div><div className="record-actions"><button onClick={() => setEditor({ id: record.id, json: JSON.stringify(record.data, null, 2) })}>تعديل</button><button className="danger-btn" onClick={() => erase(record.id)}>حذف</button></div></article>)}
                </div>
              )}
            </section>
          )}
        </div>
      </main>
      {editor && <div className="modal-backdrop" role="presentation"><section className="editor-modal" role="dialog" aria-modal="true" aria-labelledby="editor-title"><div className="modal-title"><div><span className="eyebrow">Firestore · {active}</span><h2 id="editor-title">{editor.id ? 'تعديل مستند' : 'إضافة مستند'}</h2></div><button className="close-btn" onClick={() => setEditor(null)} aria-label="إغلاق">×</button></div>{editor.id && <label>معرّف المستند<input readOnly value={editor.id} /></label>}{active === 'products' && (storageReady ? <div className="image-upload"><label>صورة المنتج من الجهاز<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={chooseProductImage} disabled={!editor.id || uploadProgress !== null} /></label><small>{editor.id ? 'JPG أو PNG أو WebP أو AVIF · حتى 5 ميجابايت. ارفع الصورة ثم احفظ سجل المنتج.' : 'احفظ سجل المنتج أولاً، ثم افتحه للتعديل لرفع الصورة.'}</small>{uploadProgress !== null && <progress max="100" value={uploadProgress}>{uploadProgress}%</progress>}</div> : <div className="image-upload"><strong>رفع الصور غير مفعّل بعد</strong><small>لم يتم إنشاء bucket في Firebase Storage بعد. تم إيقاف الرفع لحماية الواجهة؛ يلزم إنشاء bucket ونشر storage.rules ثم تمكين VITE_FIREBASE_STORAGE_ENABLED.</small></div>)}<label>بيانات المستند بصيغة JSON<textarea rows="14" spellCheck="false" value={editor.json} onChange={(event) => setEditor({ ...editor, json: event.target.value })} /></label><p>استخدم مخطط المجموعة الموثق. التغييرات تؤثر مباشرة على قاعدة Firebase عند تكوينها.</p><div className="modal-actions"><button className="secondary-btn" onClick={() => setEditor(null)}>إلغاء</button><button className="primary-btn compact" onClick={persist} disabled={busy || uploadProgress !== null}>حفظ في Firestore</button></div></section></div>}
    </div>
  )
}

export default function AdminApp() {
  const [session, setSession] = useState({ status: firebaseReady ? 'loading' : 'setup', user: null })

  useEffect(() => {
    if (!firebaseReady) return undefined
    return onAuthStateChanged(auth, async (user) => {
      if (!user) { setSession({ status: 'signed-out', user: null }); return }
      try {
        const token = await getIdTokenResult(user)
        setSession(token.claims.admin === true ? { status: 'admin', user } : { status: 'forbidden', user })
      } catch {
        setSession({ status: 'error', user })
      }
    })
  }, [])

  if (!firebaseReady) return <FirebaseSetup />
  if (session.status === 'loading') return <main className="login-screen"><div className="loading-card">جارٍ التحقق من جلسة Firebase…</div></main>
  if (session.status === 'signed-out') return <Login />
  if (session.status === 'forbidden') return <main className="login-screen" dir="rtl"><section className="login-card"><div className="brand-mark">!</div><span className="eyebrow">ممنوع الوصول</span><h1>هذا الحساب ليس مديراً</h1><p>تم تسجيل الدخول، لكن Firebase لم يمنح الحساب مطالبة <code>admin: true</code>. لا يمكن قراءة أو تعديل بيانات المتجر.</p><button className="primary-btn" onClick={() => signOut(auth)}>تسجيل الخروج</button></section></main>
  if (session.status === 'error') return <main className="login-screen" dir="rtl"><section className="login-card"><h1>تعذر التحقق من الصلاحية</h1><p>لم نتمكن من قراءة مطالبة المدير من Firebase.</p><button className="primary-btn" onClick={() => signOut(auth)}>تسجيل الخروج</button></section></main>
  return <AdminConsole user={session.user} onLogout={() => signOut(auth)} />
}
