import React, { useEffect, useMemo, useState } from 'react'
import { Link } from '../lib/core.jsx'
import { useAuth } from '../lib/auth.jsx'
import AuthGate from '../components/AuthGate.jsx'
import {
  storeOfOwner, updateStore, listProducts, createProduct, updateProduct, deleteProduct,
  storeOrders, setMerchantOrderStatus, listCategories, when
} from '../lib/db.js'
import { getStorageSafe } from '../lib/firebase.js'
import { getDownloadURL, ref as sref, uploadBytes } from 'firebase/storage'
import { primaryProductImage, productImagesOf } from '../lib/productImages.js'
import * as I from '../components/Icons.jsx'

/* ─────────── image field: real Storage upload, honest fallback ─────────── */
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

function uploadErrorMessage(error) {
  const code = error?.code || 'storage/unknown'
  if (code === 'storage/unauthenticated') return 'انتهت جلسة الدخول. سجّل الدخول مجدداً ثم أعد المحاولة.'
  if (code === 'storage/unauthorized') return 'لا تسمح صلاحيات Firebase برفع هذه الصورة لهذا الحساب. لم يُحفظ الملف.'
  if (['storage/bucket-not-found', 'storage/no-default-bucket', 'storage/quota-exceeded', 'storage/unknown'].includes(code)) {
    return `تعذّر الوصول إلى Firebase Storage (${code}). التخزين السحابي غير متاح أو غير مهيأ في المشروع الحالي؛ لم تُحفظ الصورة. يمكنك لصق رابط صورة مباشر مؤقتاً.`
  }
  return `تعذّر رفع الصورة (${code}). تحقق من الاتصال ونوع الملف ثم أعد المحاولة.`
}

function validateImage(file, maxBytes) {
  if (!IMAGE_TYPES.has(file.type)) return 'الأنواع المدعومة: JPEG وPNG وWebP.'
  if (!file.size || file.size >= maxBytes) return `حجم الصورة يجب أن يكون أقل من ${Math.floor(maxBytes / 1024 / 1024)} ميغابايت.`
  return ''
}

function ImageField({ label, value, onChange, path = 'products', square = false }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const invalid = validateImage(file, 3 * 1024 * 1024)
    if (invalid) { setErr(invalid); return }
    setBusy(true); setErr('')
    try {
      const storage = await getStorageSafe()
      if (!storage) throw Object.assign(new Error('Firebase Storage غير متاح'), { code: 'storage/bucket-not-found' })
      const { auth } = await import('../lib/firebase.js')
      const uid = auth.currentUser?.uid
      if (!uid) throw Object.assign(new Error('المستخدم غير مسجل الدخول'), { code: 'storage/unauthenticated' })
      const r = sref(storage, `${path}/${uid}/${Date.now()}_${file.name.replace(/[^\w.\-]/g, '_')}`)
      await uploadBytes(r, file, { contentType: file.type, cacheControl: 'public,max-age=3600' })
      onChange(await getDownloadURL(r))
    } catch (error) {
      setErr(uploadErrorMessage(error))
    } finally { setBusy(false) }
  }
  return (
    <div className="field">
      <span className="flabel">{label}</span>
      <div className="row" style={{ gap: 8 }}>
        <div style={{ width: square ? 54 : 90, height: 54, borderRadius: 9, background: 'var(--bg-2)', overflow: 'hidden', display: 'grid', placeItems: 'center', flex: 'none' }}>
          {value ? <img src={value} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span className="xs muted">لا صورة</span>}
        </div>
        <input className="input" style={{ flex: 1 }} dir="ltr" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="https://..." />
        <label className="btn btn-ghost btn-xs" style={{ height: 34, whiteSpace: 'nowrap', cursor: 'pointer' }}>
          {busy ? '...' : 'رفع'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pick} />
        </label>
      </div>
      {err && <div className="upload-warn" role="alert">{err}</div>}
    </div>
  )
}

function ProductImagesField({ value = [], onChange }) {
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [err, setErr] = useState('')
  const [urlDraft, setUrlDraft] = useState('')
  const images = productImagesOf({ images: value })

  const addFiles = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!files.length) return
    if (images.length + files.length > 8) {
      setErr(`يمكن إضافة 8 صور كحد أقصى؛ لديك حالياً ${images.length}.`)
      return
    }
    const invalid = files.map((file) => validateImage(file, 4 * 1024 * 1024)).find(Boolean)
    if (invalid) { setErr(invalid); return }

    setBusy(true); setErr('')
    const uploaded = []
    try {
      const storage = await getStorageSafe()
      if (!storage) throw Object.assign(new Error('Firebase Storage غير متاح'), { code: 'storage/bucket-not-found' })
      const { auth } = await import('../lib/firebase.js')
      const uid = auth.currentUser?.uid
      if (!uid) throw Object.assign(new Error('المستخدم غير مسجل الدخول'), { code: 'storage/unauthenticated' })

      for (const [index, file] of files.entries()) {
        setProgress(`رفع الصورة ${index + 1} من ${files.length}…`)
        const safeName = file.name.replace(/[^\w.\-]/g, '_')
        const ref = sref(storage, `products/${uid}/${Date.now()}_${index}_${safeName}`)
        await uploadBytes(ref, file, { contentType: file.type, cacheControl: 'public,max-age=3600' })
        uploaded.push(await getDownloadURL(ref))
        onChange([...images, ...uploaded])
      }
    } catch (error) {
      setErr(uploadErrorMessage(error))
    } finally {
      setBusy(false); setProgress('')
    }
  }

  const addUrls = () => {
    const entries = urlDraft.split(/\r?\n/).map((item) => item.trim()).filter(Boolean)
    if (!entries.length) return
    if (images.length + entries.length > 8) { setErr('يمكن إضافة 8 صور كحد أقصى.'); return }
    const invalid = entries.some((item) => {
      try { return !['http:', 'https:'].includes(new URL(item).protocol) } catch { return true }
    })
    if (invalid) { setErr('أدخل رابط صورة صحيحاً يبدأ بـ https:// أو http://، رابطاً واحداً في كل سطر.'); return }
    onChange([...new Set([...images, ...entries])])
    setUrlDraft(''); setErr('')
  }

  return (
    <div className="field">
      <span className="flabel">صور المنتج (حتى 8 صور)</span>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <label className="btn btn-ghost btn-xs" style={{ height: 34, cursor: busy ? 'wait' : 'pointer' }}>
          {busy ? (progress || 'جارٍ الرفع…') : 'اختيار صور من الاستوديو'}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={busy || images.length >= 8} onChange={addFiles} />
        </label>
        <span className="xs muted">JPEG أو PNG أو WebP، أقل من 4 ميغابايت للصورة</span>
      </div>

      {images.length > 0 && (
        <div className="merchant-image-grid" aria-label="صور المنتج">
          {images.map((src, index) => (
            <div className="merchant-image-card" key={`${src}-${index}`}>
              <img src={src} alt={`صورة المنتج ${index + 1}`} loading="lazy" />
              <div className="merchant-image-actions">
                <button type="button" className="btn btn-ghost btn-xs" onClick={() => onChange([src, ...images.filter((_, i) => i !== index)])} disabled={index === 0}>رئيسية</button>
                <button type="button" className="btn btn-no btn-xs" onClick={() => onChange(images.filter((_, i) => i !== index))} aria-label={`حذف الصورة ${index + 1}`}>حذف</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="row mt-2" style={{ gap: 8, alignItems: 'stretch' }}>
        <textarea className="input" rows={2} value={urlDraft} onChange={(event) => setUrlDraft(event.target.value)} placeholder={'أو الصق روابط الصور (رابط واحد في كل سطر)'} aria-label="روابط صور المنتج" />
        <button type="button" className="btn btn-ghost btn-xs" onClick={addUrls} style={{ minWidth: 100 }}>إضافة روابط</button>
      </div>
      <div className="xs muted mt-1">يمكن حفظ الصور كرابط مباشر. رفع الملفات من الجهاز يتطلب أن تكون خدمة Firebase Storage مفعّلة للمشروع.</div>
      {err && <div className="upload-warn" role="alert">{err}</div>}
    </div>
  )
}

const EMPTY_P = {
  title: '', brand: '', dept: 'electronics', sub: '', price: '', oldPrice: '',
  wholesale: '', stock: 10, sku: '', image: '', images: [], emoji: '🛍️', description: '',
  colors: '', sizes: '', express: false, freeShip: true, status: 'pending'
}

export default function Merchant() {
  const { user, isMerchant, loading } = useAuth()
  const [store, setStore] = useState(null)
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [cats, setCats] = useState([])
  const [tab, setTab] = useState('overview')
  const [busy, setBusy] = useState(true)
  const [msg, setMsg] = useState('')
  const [loadError, setLoadError] = useState('')
  const [form, setForm] = useState(EMPTY_P)
  const [editId, setEditing] = useState(null)

  const load = async () => {
    if (!user) return
    setBusy(true)
    setLoadError('')
    let storeLoaded = false
    try {
      const s = await storeOfOwner(user.uid)
      storeLoaded = true
      setStore(s)
      if (s) {
        const [ps, os] = await Promise.all([
          listProducts({ storeId: s.id, ownerId: user.uid, status: null, max: 200 }),
          storeOrders(user.uid).catch(() => [])
        ])
        setProducts(ps)
        setOrders(os)
      } else { setProducts([]); setOrders([]) }
      listCategories().then(setCats).catch(() => {})
    } catch (e) {
      console.error('Failed to load merchant dashboard data:', e)
      if (!storeLoaded) setStore(null)
      setLoadError(e?.code || e?.message || 'unknown')
    }
    finally { setBusy(false) }
  }
  useEffect(() => { if (user && isMerchant) load() }, [user, isMerchant])

  if (loading) return <div className="container page-pad"><div className="skeleton skeleton-card" style={{ height: 180 }} /></div>
  if (!isMerchant) return <AuthGate need="merchant" title="لوحة التاجر" note="تحتاج حساب تاجر مُعتمد لإدارة متجرك." />
  if (busy && !store) return <div className="container page-pad"><div className="skeleton skeleton-card" style={{ height: 180 }} /></div>
  if (!store) {
    return (
      <div className="container page-pad" style={{ maxWidth: 620 }}>
        <div className="empty">
          <div className="e-ico">🏪</div>
          <h3>لا يوجد متجر مرتبط بحسابك بعد</h3>
          <p>{loadError ? `تعذّر تحميل بيانات المتجر (${loadError}). أعد تحميل الصفحة.` : 'عند موافقة الإدارة على طلبك يُنشأ متجرك تلقائياً وترتبط لوحة التحكم به.'}</p>
          <Link to="/join" className="btn btn-primary">انضم كتاجر</Link>
        </div>
      </div>
    )
  }

  const revenue = orders.filter((o) => o.status !== 'cancelled').reduce((n, o) => n + (o.subtotal || 0), 0)
  const pendingP = products.filter((p) => p.status === 'pending').length
  const lowStock = products.filter((p) => (p.stock || 0) <= 3).length

  const startEdit = (p) => {
    setEditing(p.id)
    const images = productImagesOf(p)
    setForm({
      title: p.title || '', brand: p.brand || '', dept: p.dept || 'electronics', sub: p.sub || '',
      price: p.price ?? '', oldPrice: p.oldPrice ?? '', wholesale: p.wholesale ?? '', stock: p.stock ?? 0,
      sku: p.sku || '', image: primaryProductImage(p), images, emoji: p.emoji || '🛍️', description: p.description || '',
      colors: (p.colors || []).join(', '), sizes: (p.sizes || []).join(', '),
      express: !!p.express, freeShip: p.freeShip !== false, status: p.status || 'pending'
    })
    setTab('new')
  }

  const save = async (e) => {
    e.preventDefault()
    setMsg('')
    const payload = {
      title: form.title, brand: form.brand, dept: form.dept, sub: form.sub,
      price: Number(form.price) || 0, oldPrice: Number(form.oldPrice) || 0,
      wholesale: Number(form.wholesale) || 0, stock: Number(form.stock) || 0,
      sku: form.sku || 'SQ-' + Date.now().toString().slice(-6),
      images: productImagesOf({ images: form.images, image: form.image }),
      image: primaryProductImage({ images: form.images, image: form.image }),
      emoji: form.emoji || '🛍️', description: form.description,
      colors: form.colors ? form.colors.split(',').map((s) => s.trim()).filter(Boolean) : [],
      sizes: form.sizes ? form.sizes.split(',').map((s) => s.trim()).filter(Boolean) : [],
      express: !!form.express, freeShip: !!form.freeShip,
      storeId: store.id, ownerId: user.uid, storeName: store.name
    }
    try {
      if (editId) await updateProduct(editId, payload)
      else await createProduct({ ...payload, status: 'pending' })
      setMsg(editId ? 'تم تحديث المنتج ✓' : 'أُرسل المنتج للمراجعة — يظهر في السوق بعد موافقة الإدارة ✓')
      setForm(EMPTY_P); setEditing(null); setTab('products'); load()
    } catch (e2) { setMsg('خطأ: ' + (e2?.code || e2?.message || 'تعذّر الحفظ')) }
  }

  const roots = cats.filter((c) => !c.parent)
  const subs = cats.filter((c) => c.parent === form.dept)

  return (
    <div className="container page-pad">
      <div className="store-hero">
        <div className="sh-cover">{store.cover && <img src={store.cover} alt="" />}</div>
        <div className="sh-body">
          <div className="sh-logo">{store.logo ? <img src={store.logo} alt="" /> : (store.name || 'م').charAt(0)}</div>
          <div className="grow" style={{ minWidth: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 800 }}>{store.name}</div>
            <div className="stat-line">
              <span>{store.category || 'متجر'}</span><span>{store.city || ''}</span>
              <span className={'status-dot ' + (store.status === 'active' ? 'active' : 'suspended')}>
                {store.status === 'active' ? 'متجر نشط' : 'موقوف'}
              </span>
            </div>
          </div>
          <Link to={'/store/' + store.id} className="btn btn-primary" style={{ height: 34, fontSize: 12 }}>عرض المتجر</Link>
        </div>
      </div>
      {loadError && <p className="auth-err" role="status">تعذّر تحميل بعض بيانات المتجر ({loadError}).</p>}

      <div className="kpi-grid mt-3">
        <div className="kpi"><span>الإيرادات</span><b>{(revenue).toLocaleString('en-US')}</b><i>ر.ي</i></div>
        <div className="kpi"><span>الطلبات</span><b>{orders.length}</b><i>طلب</i></div>
        <div className="kpi"><span>المنتجات</span><b>{products.length}</b><i>منها {pendingP} بالمراجعة</i></div>
        <div className="kpi"><span>مخزون منخفض</span><b>{lowStock}</b><i>منتج</i></div>
      </div>

      <div className="dash-tabs mt-3">
        {[['overview', 'نظرة عامة'], ['products', 'منتجاتي'], ['new', editId ? 'تعديل منتج' : 'إضافة منتج'], ['orders', 'الطلبات'], ['customers', 'العملاء'], ['settings', 'إعدادات المتجر']].map(([k, l]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => { if (k === 'new' && tab !== 'new') { setForm(EMPTY_P); setEditing(null) } setTab(k) }}>{l}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="form-card">
          <h3 style={{ fontSize: 15, marginBottom: 10 }}>أحدث الطلبات</h3>
          {orders.length === 0 ? <div className="empty-mini">لا توجد طلبات واردة بعد. أضف منتجاتك وستبدأ الطلبات بالوصول.</div> : (
            <div className="table-wrap"><table className="dtable">
              <thead><tr><th>الطلب</th><th>العميل</th><th>الإجمالي</th><th>التاريخ</th><th>الحالة</th></tr></thead>
              <tbody>{orders.slice(0, 6).map((o) => (
                <tr key={o.id}><td className="mono">#{String(o.id).slice(-6)}</td><td>{o.buyerName || '—'}</td><td><b>{o.subtotal} ر.ي</b></td><td className="xs">{when(o.createdAt)}</td>
                  <td><span className={'status-dot ' + (o.status === 'cancelled' ? 'cancelled' : 'placed')}>{o.status === 'cancelled' ? 'ملغي' : o.status === 'delivered' ? 'مُسلَّم' : 'قيد التجهيز'}</span></td></tr>
              ))}</tbody>
            </table></div>
          )}
          {pendingP > 0 && <div className="upload-warn mt-3">لديك {pendingP} منتج بانتظار مراجعة إدارة سوقنا. النشر بيد الإدارة فقط — لا يمكن للتاجر تجاوز المراجعة (مفروض بقواعد Firestore).</div>}
        </div>
      )}

      {tab === 'products' && (
        <div className="table-wrap">
          <table className="dtable">
            <thead><tr><th>المنتج</th><th>السعر</th><th>جملة</th><th>المخزون</th><th>الحالة</th><th>إجراءات</th></tr></thead>
            <tbody>
              {products.length === 0 && <tr><td colSpan={6}><div className="empty-mini">لا منتجات — ابدأ بـ «إضافة منتج».</div></td></tr>}
              {products.map((p) => (
                <tr key={p.id}>
                  <td><div className="t-title"><span className="t-thumb">{primaryProductImage(p) ? <img src={primaryProductImage(p)} alt="" /> : (p.emoji || '🛍️')}</span>
                    <div><div style={{ fontWeight: 700 }}>{p.title}</div><div className="xs muted">{p.brand} · {p.sku}</div></div></div></td>
                  <td><b>{p.price}</b> ر.ي{p.oldPrice ? <span className="xs muted" style={{ textDecoration: 'line-through', marginRight: 4 }}>{p.oldPrice}</span> : null}</td>
                  <td>{p.wholesale || '—'}</td>
                  <td>{p.stock ?? 0}</td>
                  <td><span className={'status-dot ' + (p.status || 'pending')}>{p.status === 'published' ? 'منشور' : p.status === 'rejected' ? 'مرفوض' : p.status === 'paused' ? 'موقوف' : 'قيد المراجعة'}</span></td>
                  <td><div className="row-actions">
                    <button className="btn btn-ghost btn-xs" onClick={() => startEdit(p)}>تعديل</button>
                    {p.status === 'published'
                      ? <button className="btn btn-no btn-xs" onClick={async () => { await updateProduct(p.id, { status: 'paused' }); load() }}>إيقاف</button>
                      : <button className="btn btn-ghost btn-xs" onClick={async () => { await updateProduct(p.id, { status: 'pending' }); load() }}>إعادة للمراجعة</button>}
                    <button className="btn btn-no btn-xs" onClick={async () => { if (confirm('حذف المنتج نهائياً؟')) { await deleteProduct(p.id); load() } }}>حذف</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'new' && (
        <form className="form-card" onSubmit={save}>
          <h3 style={{ fontSize: 16, marginBottom: 10 }}>{editId ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h3>
          {msg && <div className={msg.startsWith('خطأ') ? 'auth-err' : 'auth-ok'}>{msg}</div>}
          <div className="form-grid two">
            <label className="field" style={{ gridColumn: '1/-1' }}><span className="flabel">اسم المنتج *</span>
              <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
            <label className="field"><span className="flabel">العلامة التجارية *</span>
              <input className="input" required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></label>
            <label className="field"><span className="flabel">رمز المنتج SKU</span>
              <input className="input" dir="ltr" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="SQ-1001" /></label>
            <label className="field"><span className="flabel">القسم</span>
              <select className="select" value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value, sub: '' })}>
                {(roots.length ? roots : [{ id: 'electronics', name: 'الإلكترونيات' }]).map((c) => <option key={c.id} value={c.slug || c.id}>{c.name}</option>)}
              </select></label>
            <label className="field"><span className="flabel">التصنيف الفرعي</span>
              <select className="select" value={form.sub} onChange={(e) => setForm({ ...form, sub: e.target.value })}>
                <option value="">— اختر —</option>
                {subs.map((c) => <option key={c.id} value={c.slug || c.id}>{c.name}</option>)}
              </select></label>
            <label className="field"><span className="flabel">سعر التجزئة (ر.ي) *</span>
              <input className="input" type="number" min="1" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
            <label className="field"><span className="flabel">السعر قبل الخصم</span>
              <input className="input" type="number" min="0" step="0.01" value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} /></label>
            <label className="field"><span className="flabel">سعر الجملة</span>
              <input className="input" type="number" min="0" step="0.01" value={form.wholesale} onChange={(e) => setForm({ ...form, wholesale: e.target.value })} /></label>
            <label className="field"><span className="flabel">الكمية المتاحة</span>
              <input className="input" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></label>
            <label className="field"><span className="flabel">الألوان (مفصولة بفاصلة)</span>
              <input className="input" value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="أسود, أبيض" /></label>
            <label className="field"><span className="flabel">المقاسات</span>
              <input className="input" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="S, M, L" /></label>
            <label className="field" style={{ gridColumn: '1/-1' }}><span className="flabel">الوصف</span>
              <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          </div>
          <div className="mt-2">
            <ProductImagesField value={form.images} onChange={(images) => setForm({ ...form, images, image: images[0] || '' })} />
          </div>
          <div className="row mt-2" style={{ gap: 14, flexWrap: 'wrap', fontSize: 12.5 }}>
            <label className="row" style={{ gap: 6 }}><input type="checkbox" checked={form.express} onChange={(e) => setForm({ ...form, express: e.target.checked })} /> توصيل إكسبرس</label>
            <label className="row" style={{ gap: 6 }}><input type="checkbox" checked={form.freeShip} onChange={(e) => setForm({ ...form, freeShip: e.target.checked })} /> شحن مجاني</label>
          </div>
          <div className="row mt-3" style={{ gap: 8 }}>
            <button className="btn btn-primary" style={{ height: 44 }}>{editId ? 'حفظ التعديلات' : 'إرسال للمراجعة'}</button>
            <button type="button" className="btn btn-ghost" style={{ height: 44 }} onClick={() => { setForm(EMPTY_P); setEditing(null); setTab('products') }}>إلغاء</button>
          </div>
        </form>
      )}

      {tab === 'orders' && (
        <div className="table-wrap">
          <table className="dtable">
            <thead><tr><th>الطلب</th><th>العميل</th><th>المنتجات</th><th>الإجمالي</th><th>الحالة</th><th>تحديث</th></tr></thead>
            <tbody>
              {orders.length === 0 && <tr><td colSpan={6}><div className="empty-mini">لا طلبات واردة.</div></td></tr>}
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="mono">#{String(o.id).slice(-6)}</td>
                  <td><div style={{ fontWeight: 700 }}>{o.buyerName || '—'}</div><div className="xs muted" dir="ltr">{o.buyerPhone || ''}</div></td>
                  <td className="xs">{(o.items || []).map((i) => `${i.title} ×${i.qty}`).join(' · ').slice(0, 70)}</td>
                  <td><b>{o.subtotal}</b></td>
                  <td><span className={'status-dot ' + (o.status === 'cancelled' ? 'cancelled' : 'placed')}>{o.status}</span></td>
                  <td>
                    <select className="select" style={{ height: 30, fontSize: 11.5, width: 122 }} value={o.status}
                      onChange={async (e) => { await setMerchantOrderStatus(o.id, user.uid, e.target.value, o.lineIds); load() }}>
                      {['placed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'customers' && <Customers orders={orders} />}
      {tab === 'settings' && <StoreSettings store={store} onSaved={load} />}
    </div>
  )
}

function Customers({ orders }) {
  const map = new Map()
  for (const o of orders) {
    const k = o.uid || o.buyerEmail || o.buyerName
    if (!k) continue
    const c = map.get(k) || { name: o.buyerName, phone: o.buyerPhone, email: o.buyerEmail, orders: 0, total: 0 }
    c.orders += 1; c.total += o.subtotal || 0
    map.set(k, c)
  }
  const list = [...map.values()]
  if (!list.length) return <div className="form-card"><div className="empty-mini">لا عملاء بعد.</div></div>
  return (
    <div className="table-wrap"><table className="dtable">
      <thead><tr><th>العميل</th><th>الجوال</th><th>الطلبات</th><th>إجمالي الشراء</th><th>تواصل</th></tr></thead>
      <tbody>{list.map((c, i) => (
        <tr key={i}><td><b>{c.name || '—'}</b><div className="xs muted" dir="ltr">{c.email || ''}</div></td>
          <td dir="ltr">{c.phone || '—'}</td><td>{c.orders}</td><td>{c.total} ر.ي</td>
          <td>{c.phone ? <a className="btn btn-ghost btn-xs" href={'https://wa.me/' + String(c.phone).replace(/\D/g, '')} target="_blank" rel="noreferrer">واتساب</a> : '—'}</td></tr>
      ))}</tbody>
    </table></div>
  )
}

function StoreSettings({ store, onSaved }) {
  const [f, setF] = useState({ name: store.name || '', description: store.description || '', logo: store.logo || '', cover: store.cover || '', city: store.city || '', phone: store.phone || '' })
  const [msg, setMsg] = useState('')
  return (
    <form className="form-card" onSubmit={async (e) => {
      e.preventDefault()
      try { await updateStore(store.id, f); setMsg('تم حفظ إعدادات المتجر ✓'); onSaved && onSaved() }
      catch (e2) { setMsg('خطأ: ' + (e2?.code || '')) }
    }}>
      {msg && <div className={msg.startsWith('خطأ') ? 'auth-err' : 'auth-ok'}>{msg}</div>}
      <div className="form-grid two">
        <label className="field"><span className="flabel">اسم المتجر</span><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="field"><span className="flabel">المدينة</span><input className="input" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></label>
        <label className="field" style={{ gridColumn: '1/-1' }}><span className="flabel">الوصف</span><textarea className="input" rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
        <label className="field"><span className="flabel">جوال المتجر</span><input className="input" dir="ltr" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
      </div>
      <div className="mt-2"><ImageField label="شعار المتجر" value={f.logo} onChange={(v) => setF({ ...f, logo: v })} path="stores" square /></div>
      <div className="mt-2"><ImageField label="صورة الغلاف" value={f.cover} onChange={(v) => setF({ ...f, cover: v })} path="stores" /></div>
      <button className="btn btn-primary mt-3" style={{ height: 44 }}>حفظ</button>
    </form>
  )
}
