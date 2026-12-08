import React, { useEffect, useState } from 'react'
import { Link } from '../lib/core.jsx'
import { useAuth } from '../lib/auth.jsx'
import { applyAsMerchant, myApplications, when } from '../lib/db.js'
import AuthGate from '../components/AuthGate.jsx'

const CATS = ['إلكترونيات', 'أزياء', 'منزل ومطبخ', 'جمال وعطور', 'بقالة', 'رياضة', 'أطفال وألعاب', 'كتب وقرطاسية', 'أخرى']

export default function Join() {
  const { user, profile, loading, isMerchant } = useAuth()
  const [apps, setApps] = useState([])
  const [sending, setSending] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [f, setF] = useState({
    ownerName: '', phone: '', storeName: '', storeNameEn: '', category: 'إلكترونيات',
    city: 'صنعاء', description: '', logoUrl: '', coverUrl: '', commercialReg: '', iban: ''
  })
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  useEffect(() => {
    if (!user) return
    myApplications(user.uid).then(setApps).catch(() => {})
  }, [user, msg])

  const pending = apps.find((a) => a.status === 'pending')
  const approved = apps.find((a) => a.status === 'approved')

  const submit = async (e) => {
    e.preventDefault()
    setSending(true); setErr(''); setMsg('')
    try {
      await applyAsMerchant({
        uid: user.uid,
        ownerEmail: user.email,
        ownerName: f.ownerName || profile?.name || '',
        phone: f.phone,
        storeName: f.storeName,
        storeNameEn: f.storeNameEn,
        category: f.category,
        city: f.city,
        description: f.description,
        logoUrl: f.logoUrl,
        coverUrl: f.coverUrl,
        commercialReg: f.commercialReg,
        iban: f.iban
      })
      setMsg('تم إرسال طلبك إلى إدارة سوقنا — ستتم مراجعته والرد عليك.')
    } catch (e2) {
      setErr('تعذّر إرسال الطلب: ' + (e2?.message || 'تحقق من الاتصال'))
    } finally { setSending(false) }
  }

  if (loading) return <div className="container page-pad"><div className="skeleton skeleton-card" style={{ height: 200 }} /></div>
  if (!user) return <AuthGate title="سجّل الدخول للتقديم كتاجر" note="تحتاج حساباً في سوقنا لإرسال طلب الانضمام كتاجر." />

  return (
    <div className="container page-pad" style={{ maxWidth: 860 }}>
      <div className="crumbs"><Link to="/">الرئيسية</Link><span className="sep">/</span><Link to="/me">حسابي</Link><span className="sep">/</span><b>انضم كتاجر</b></div>

      <div className="hero-join mt-2">
        <h1>بِع على سوقنا</h1>
        <p>افتح متجرك المستقل، أضف منتجاتك بأسعار الجملة والتجزئة، واستقبل الطلبات — كل ذلك من لوحة تحكم واحدة.</p>
        <div className="join-steps">
          {['سجّل الدخول', 'املأ بيانات المتجر', 'مراجعة الإدارة', 'متجرك ينطلق'].map((s, i) => (
            <div className="js" key={s}><b>{i + 1}</b><span>{s}</span></div>
          ))}
        </div>
      </div>

      {approved && (
        <div className="auth-ok mt-3">تمت الموافقة على طلبك ✓ — <Link to="/merchant" style={{ textDecoration: 'underline' }}>انتقل إلى لوحة متجرك</Link></div>
      )}
      {pending && !approved && (
        <div className="card mt-3" style={{ padding: 14 }}>
          <b style={{ fontSize: 14 }}>طلبك قيد المراجعة</b>
          <div className="xs muted mt-1">أُرسل {when(pending.createdAt)} — متجر «{pending.storeName}». ستُفعّل لوحة متجرك بعد الموافقة.</div>
        </div>
      )}
      {apps.some((a) => a.status === 'rejected') && !pending && !approved && (
        <div className="auth-err mt-3">تم رفض طلب سابق: {apps.find((a) => a.status === 'rejected')?.reviewNote || 'البيانات غير مكتملة'} — يمكنك التقديم مجدداً.</div>
      )}

      {!approved && !pending && (
        <form className="form-card mt-3" onSubmit={submit}>
          <h3 style={{ fontSize: 16, marginBottom: 12 }}>بيانات المتجر</h3>
          {err && <div className="auth-err">{err}</div>}
          {msg && <div className="auth-ok">{msg}</div>}

          <div className="form-grid two">
            <label className="field"><span className="flabel">الاسم الكامل *</span>
              <input className="input" required value={f.ownerName} onChange={set('ownerName')} placeholder={profile?.name || ''} /></label>
            <label className="field"><span className="flabel">رقم الجوال *</span>
              <input className="input" required dir="ltr" value={f.phone} onChange={set('phone')} placeholder="7xxxxxxxx" /></label>
            <label className="field"><span className="flabel">اسم المتجر (عربي) *</span>
              <input className="input" required value={f.storeName} onChange={set('storeName')} placeholder="متجر النخبة" /></label>
            <label className="field"><span className="flabel">اسم المتجر (إنجليزي)</span>
              <input className="input" dir="ltr" value={f.storeNameEn} onChange={set('storeNameEn')} placeholder="Elite Store" /></label>
            <label className="field"><span className="flabel">التصنيف الرئيسي</span>
              <select className="select" value={f.category} onChange={set('category')}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="field"><span className="flabel">المدينة</span>
              <select className="select" value={f.city} onChange={set('city')}>
                {['صنعاء', 'عدن', 'تعز', 'الحديدة', 'إب', 'المكلا', 'ذمار', 'سيئون', 'مأرب', 'شبوة'].map((c) => <option key={c}>{c}</option>)}
              </select></label>
            <label className="field" style={{ gridColumn: '1/-1' }}><span className="flabel">وصف المتجر *</span>
              <textarea className="input" required rows={3} value={f.description} onChange={set('description')}
                placeholder="ماذا تبيع؟ ما الذي يميّز متجرك؟" /></label>
            <label className="field"><span className="flabel">رابط الشعار (URL)</span>
              <input className="input" dir="ltr" value={f.logoUrl} onChange={set('logoUrl')} placeholder="https://..." /></label>
            <label className="field"><span className="flabel">رابط صورة الغلاف (URL)</span>
              <input className="input" dir="ltr" value={f.coverUrl} onChange={set('coverUrl')} placeholder="https://..." /></label>
            <label className="field"><span className="flabel">السجل التجاري</span>
              <input className="input" value={f.commercialReg} onChange={set('commercialReg')} placeholder="1010xxxxxx" /></label>
            <label className="field"><span className="flabel">بيانات الحساب البنكي (اختياري)</span>
              <input className="input" value={f.iban} onChange={set('iban')} placeholder="اسم البنك / رقم الحساب" /></label>
          </div>

          <div className="upload-warn">
            رفع الصور مباشرة يحتاج Firebase Storage، وهو غير مُفعّل في هذه الخطة المجانية (يتطلب ترقية Blaze).
            لذلك يُدخل رابط الصورة الآن، ويُخزَّن في Firestore كحقل نصي — بدون تزييف رفع أو base64.
          </div>

          <div className="row mt-3" style={{ gap: 10 }}>
            <button className="btn btn-primary" disabled={sending} style={{ height: 44 }}>
              {sending ? 'جارٍ الإرسال...' : 'إرسال طلب الانضمام'}
            </button>
            <Link to="/me" className="btn btn-ghost" style={{ height: 44 }}>رجوع</Link>
          </div>
        </form>
      )}
    </div>
  )
}
