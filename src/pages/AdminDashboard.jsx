import React, { useEffect, useMemo, useState } from 'react'
import { Link } from '../lib/core.jsx'
import { useAuth } from '../lib/auth.jsx'
import AuthGate from '../components/AuthGate.jsx'
import {
  listApplications, reviewApplication, listStores, setStoreStatus, updateStore,
  allProductsAdmin, setProductStatus, allOrders, setOrderStatus,
  listCategories, saveCategory, deleteCategory, getSettings, saveSettings,
  when, createStore, getStore, restoreLeafCategories
} from '../lib/db.js'
import { db } from '../lib/firebase.js'
import { doc, setDoc, collection, getDocs, query, limit } from 'firebase/firestore'
import { primaryProductImage } from '../lib/productImages.js'
import * as I from '../components/Icons.jsx'

const money = (n) => (Number(n) || 0).toLocaleString('en-US')

export default function AdminDashboard() {
  const { isAdmin, loading, user } = useAuth()
  const [tab, setTab] = useState('overview')
  const [apps, setApps] = useState([])
  const [stores, setStores] = useState([])
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [users, setUsers] = useState([])
  const [cats, setCats] = useState([])
  const [settings, setSettings] = useState(null)
  const [busy, setBusy] = useState(true)
  const [flash, setFlash] = useState('')

  const load = async () => {
    setBusy(true)
    try {
      const [a, s, p, o, c, st] = await Promise.all([
        listApplications(), listStores({ onlyActive: false }), allProductsAdmin(),
        allOrders(), listCategories(), getSettings()
      ])
      setApps(a); setStores(s); setProducts(p); setOrders(o); setCats(c); setSettings(st)
      if (isAdmin) {
        const uq = await getDocs(query(collection(db, 'users'), limit(200))).catch(() => null)
        setUsers(uq ? uq.docs.map((d) => ({ id: d.id, ...d.data() })) : [])
      }
    } catch (e) { setFlash('تعذّر تحميل بعض البيانات: ' + (e?.message || '')) }
    finally { setBusy(false) }
  }

  useEffect(() => { if (isAdmin) load() }, [isAdmin])

  if (loading) return <div className="container page-pad"><div className="skeleton skeleton-card" style={{ height: 200 }} /></div>
  if (!isAdmin) return <AuthGate need="admin" title="لوحة إدارة سوقنا" note="هذه اللوحة متاحة لدور «مدير» فقط." />

  const pendingApps = apps.filter((a) => a.status === 'pending')
  const pendingP = products.filter((p) => p.status === 'pending')
  const revenue = orders.filter((o) => o.status !== 'cancelled').reduce((n, o) => n + (o.total || 0), 0)

  const approve = async (a) => {
    setBusy(true)
    try {
      // 1) create the store owned by the applicant
      const storeId = await createStore({
        name: a.storeName || 'متجر جديد',
        nameEn: a.storeNameEn || '',
        ownerId: a.uid, ownerName: a.ownerName || '', ownerEmail: a.ownerEmail || '',
        category: a.category || 'عام', city: a.city || 'صنعاء',
        description: a.description || '', logo: a.logoUrl || '', cover: a.coverUrl || '',
        phone: a.phone || '', status: 'active', source: 'application', applicationId: a.id
      })
      // 2) promote the user to merchant and link the store
      await setDoc(doc(db, 'roles', a.uid), { role: 'merchant', storeId, grantedAt: new Date().toISOString(), grantedBy: user.uid }, { merge: true })
      await setDoc(doc(db, 'users', a.uid), { role: 'merchant', storeId }, { merge: true })
      // 3) mark application approved
      await reviewApplication(a.id, 'approved', 'تم إنشاء المتجر')
      setFlash(`تمت الموافقة على «${a.storeName}» وتم إنشاء المتجر وتفعيل حساب التاجر.`)
      load()
    } catch (e) { setFlash('فشلت الموافقة: ' + (e?.message || '')) }
    finally { setBusy(false) }
  }

  const reject = async (a) => {
    const note = prompt('سبب الرفض (يظهر للتاجر):', 'البيانات غير مكتملة') || ''
    await reviewApplication(a.id, 'rejected', note)
    setFlash('تم رفض الطلب.')
    load()
  }

  return (
    <div className="page-pad" style={{ background: '#f5f5f8' }}>
      <div className="container">
        <div className="dash-top" style={{ marginBottom: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--yellow)', color: '#101018', display: 'grid', placeItems: 'center', fontSize: 20 }}>🛡️</div>
          <div className="grow">
            <div className="dt-name">لوحة إدارة سوقنا</div>
            <div className="dt-sub">مركز تحكم المنصة · {user?.email}</div>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <span className="status-dot active">{stores.length} متجر</span>
            <span className="status-dot pending">{pendingApps.length} طلب</span>
            <Link to="/" className="btn btn-primary" style={{ height: 34, fontSize: 12 }}>المتجر</Link>
          </div>
        </div>

        {flash && <div className="auth-ok" style={{ marginBottom: 10 }}>{flash}</div>}
        {busy && <div className="upload-warn" style={{ marginBottom: 10 }}>جارٍ التحديث…</div>}

        <div className="dash-tabs">
          {[['overview', 'نظرة عامة'], ['applications', `طلبات الانضمام (${pendingApps.length})`], ['stores', 'المتاجر'], ['merchants', 'المستخدمون والصلاحيات'], ['products', `المنتجات (${pendingP.length})`], ['orders', 'الطلبات'], ['categories', 'الأقسام'], ['settings', 'الإعدادات']].map(([k, l]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>

        {tab === 'overview' && (
          <>
            <div className="kpi-grid">
              <div className="kpi"><span>إجمالي المبيعات</span><b>{money(revenue)}</b><i>ر.ي</i></div>
              <div className="kpi"><span>الطلبات</span><b>{orders.length}</b><i>طلب</i></div>
              <div className="kpi"><span>المتاجر النشطة</span><b>{stores.filter((s) => s.status === 'active').length}</b><i>من {stores.length}</i></div>
              <div className="kpi"><span>المنتجات المنشورة</span><b>{products.filter((p) => p.status === 'published').length}</b><i>من {products.length}</i></div>
            </div>
            <div className="form-card mt-3">
              <div className="row between"><h3 style={{ fontSize: 15 }}>طلبات انضمام بانتظار القرار</h3><button className="linkish xs" onClick={() => setTab('applications')}>عرض الكل</button></div>
              {pendingApps.length === 0 ? <div className="empty-mini">لا طلبات معلّقة.</div> : (
                <div className="table-wrap mt-2"><table className="dtable">
                  <thead><tr><th>المتجر</th><th>المتقدّم</th><th>التصنيف</th><th>التاريخ</th><th>قرار</th></tr></thead>
                  <tbody>{pendingApps.slice(0, 5).map((a) => (
                    <tr key={a.id}><td><b>{a.storeName}</b></td><td>{a.ownerName}<div className="xs muted" dir="ltr">{a.ownerEmail}</div></td>
                      <td>{a.category}</td><td className="xs">{when(a.createdAt)}</td>
                      <td><div className="row-actions"><button className="btn btn-ok btn-xs" onClick={() => approve(a)}>موافقة</button>
                        <button className="btn btn-no btn-xs" onClick={() => reject(a)}>رفض</button></div></td></tr>
                  ))}</tbody>
                </table></div>
              )}
            </div>
          </>
        )}

        {tab === 'applications' && (
          <div className="table-wrap">
            <table className="dtable">
              <thead><tr><th>المتجر</th><th>المتقدّم</th><th>الجوال</th><th>التصنيف/المدينة</th><th>الوصف</th><th>الحالة</th><th>قرار</th></tr></thead>
              <tbody>
                {apps.length === 0 && <tr><td colSpan={7}><div className="empty-mini">لا يوجد أي طلب انضمام حتى الآن.</div></td></tr>}
                {apps.map((a) => (
                  <tr key={a.id}>
                    <td><div className="t-title"><span className="t-thumb">{a.logoUrl ? <img src={a.logoUrl} alt="" /> : '🏪'}</span><b>{a.storeName}</b></div></td>
                    <td>{a.ownerName}<div className="xs muted" dir="ltr">{a.ownerEmail}</div></td>
                    <td dir="ltr" className="xs">{a.phone || '—'}</td>
                    <td className="xs">{a.category}<div className="muted">{a.city}</div></td>
                    <td className="xs" style={{ maxWidth: 180 }}>{(a.description || '').slice(0, 80)}</td>
                    <td><span className={'status-dot ' + a.status}>{a.status === 'pending' ? 'بانتظار' : a.status === 'approved' ? 'مقبول' : 'مرفوض'}</span></td>
                    <td><div className="row-actions">
                      {a.status === 'pending' && <>
                        <button className="btn btn-ok btn-xs" onClick={() => approve(a)}>موافقة</button>
                        <button className="btn btn-no btn-xs" onClick={() => reject(a)}>رفض</button></>}
                      {a.status !== 'pending' && <span className="xs muted">{a.reviewNote || '—'}</span>}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'stores' && (
          <div className="table-wrap"><table className="dtable">
            <thead><tr><th>المتجر</th><th>المالك</th><th>المدينة</th><th>المنتجات</th><th>الحالة</th><th>إجراء</th></tr></thead>
            <tbody>
              {stores.length === 0 && <tr><td colSpan={6}><div className="empty-mini">لا متاجر — تُنشأ تلقائياً عند الموافقة على طلب تاجر أو يدوياً.</div></td></tr>}
              {stores.map((s) => (
                <tr key={s.id}>
                  <td><div className="t-title"><span className="t-thumb">{s.logo ? <img src={s.logo} alt="" /> : (s.name || 'م').charAt(0)}</span>
                    <div><b>{s.name}</b><div className="xs muted">{s.category}</div></div></div></td>
                  <td className="xs" dir="ltr">{s.ownerEmail || s.ownerId?.slice(0, 10)}</td>
                  <td className="xs">{s.city || '—'}</td>
                  <td>{products.filter((p) => p.storeId === s.id).length}</td>
                  <td><span className={'status-dot ' + (s.status === 'active' ? 'active' : 'suspended')}>{s.status === 'active' ? 'نشط' : 'موقوف'}</span></td>
                  <td><div className="row-actions">
                    <Link to={'/store/' + s.id} className="btn btn-ghost btn-xs">فتح</Link>
                    {s.status === 'active'
                      ? <button className="btn btn-no btn-xs" onClick={async () => { await setStoreStatus(s.id, 'suspended'); load() }}>إيقاف</button>
                      : <button className="btn btn-ok btn-xs" onClick={async () => { await setStoreStatus(s.id, 'active'); load() }}>تنشيط</button>}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}

        {tab === 'merchants' && (
          <div className="table-wrap"><table className="dtable">
            <thead><tr><th>المستخدم</th><th>البريد</th><th>الدور</th><th>المتجر</th><th>تغيير الدور</th></tr></thead>
            <tbody>
              {users.length === 0 && <tr><td colSpan={5}><div className="empty-mini">لا يمكن قراءة قائمة المستخدمين (قواعد الأمان تسمح للمدير فقط).</div></td></tr>}
              {users.map((u) => {
                const store = stores.find((s) => s.ownerId === u.id)
                return (
                  <tr key={u.id}>
                    <td><b>{u.name || '—'}</b><div className="xs muted mono">{u.id.slice(0, 12)}</div></td>
                    <td className="xs" dir="ltr">{u.email}</td>
                    <td><span className={'role-pill ' + (u.role === 'merchant' ? 'merchant' : u.role === 'admin' ? '' : 'buyer')}>{u.role === 'admin' ? 'مدير' : u.role === 'merchant' ? 'تاجر' : 'مشترٍ'}</span></td>
                    <td className="xs">{store ? <Link to={'/store/' + store.id} className="linkish">{store.name}</Link> : '—'}</td>
                    <td>
                      <select className="select" style={{ height: 30, fontSize: 11.5, width: 110 }} value={u.role || 'buyer'}
                        onChange={async (e) => {
                          const role = e.target.value
                          if (u.id === user.uid) { alert('لا يمكنك تغيير دورك أنت.'); return }
                          await setDoc(doc(db, 'roles', u.id), { role, grantedAt: new Date().toISOString(), grantedBy: user.uid }, { merge: true })
                          await setDoc(doc(db, 'users', u.id), { role }, { merge: true })
                          setFlash(`تم تحديث دور ${u.email} إلى ${role}`); load()
                        }}>
                        <option value="buyer">مشترٍ</option>
                        <option value="merchant">تاجر</option>
                        <option value="admin">مدير</option>
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table></div>
        )}

        {tab === 'products' && (
          <div className="table-wrap"><table className="dtable">
            <thead><tr><th>المنتج</th><th>المتجر</th><th>السعر</th><th>المخزون</th><th>الحالة</th><th>مراجعة</th></tr></thead>
            <tbody>
              {products.length === 0 && <tr><td colSpan={6}><div className="empty-mini">لا منتجات في Firestore بعد.</div></td></tr>}
              {products.map((p) => (
                <tr key={p.id}>
                  <td><div className="t-title"><span className="t-thumb">{primaryProductImage(p) ? <img src={primaryProductImage(p)} alt="" loading="lazy" /> : (p.emoji || '🛍️')}</span>
                    <div><div style={{ fontWeight: 700, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</div>
                      <div className="xs muted">{p.brand} · {p.storeName || (p.storeId ? p.storeId.slice(0, 8) : 'كتالوج قديم — غير مرتبط بمتجر')}</div></div></div></td>
                  <td className="xs">{p.storeName || (p.storeId ? p.storeId.slice(0, 8) : 'غير مرتبط')}</td>
                  <td><b>{p.price}</b></td>
                  <td>{p.stock ?? 0}</td>
                  <td><span className={'status-dot ' + (p.status || 'pending')}>{p.status === 'published' ? 'منشور' : p.status === 'pending' ? 'قيد المراجعة' : p.status === 'rejected' ? 'مرفوض' : 'موقوف'}</span></td>
                  <td><div className="row-actions">
                    <button className="btn btn-ok btn-xs" onClick={async () => { await setProductStatus(p.id, 'published'); load() }}>نشر</button>
                    <button className="btn btn-no btn-xs" onClick={async () => { await setProductStatus(p.id, 'rejected'); load() }}>رفض</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}

        {tab === 'orders' && (
          <div className="table-wrap"><table className="dtable">
            <thead><tr><th>الطلب</th><th>المشتري</th><th>المتاجر</th><th>الإجمالي</th><th>التاريخ</th><th>الحالة</th></tr></thead>
            <tbody>
              {orders.length === 0 && <tr><td colSpan={6}><div className="empty-mini">لا طلبات بعد.</div></td></tr>}
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="mono">#{String(o.id).slice(-6)}</td>
                  <td>{o.buyerName}<div className="xs muted" dir="ltr">{o.buyerEmail}</div></td>
                  <td className="xs">{(o.storeIds || []).map((id) => stores.find((s) => s.id === id)?.name || id.slice(0, 6)).join(' · ') || '—'}</td>
                  <td><b>{o.total}</b> ر.ي</td>
                  <td className="xs">{when(o.createdAt)}</td>
                  <td><select className="select" style={{ height: 30, fontSize: 11.5, width: 120 }} value={o.status}
                    onChange={async (e) => { await setOrderStatus(o.id, e.target.value); load() }}>
                    {['placed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}

        {tab === 'categories' && <CategoriesAdmin cats={cats} reload={load} flash={setFlash} />}

        {tab === 'settings' && settings && (
          <SettingsAdmin settings={settings} onSave={async (p) => { await saveSettings(p); setFlash('تم حفظ إعدادات المنصة ✓'); load() }} stores={stores} />
        )}
      </div>
    </div>
  )
}

function CategoriesAdmin({ cats, reload, flash }) {
  const [f, setF] = useState({ name: '', nameEn: '', slug: '', parent: '', icon: '📦', order: 100, level: 1, enabled: true })
  const roots = cats.filter((c) => !c.parent)
  const branches = cats.filter((c) => c.level === 2)
  const byParent = useMemo(() => {
    const m = {}
    cats.forEach((c) => { if (c.parent) (m[c.parent] = m[c.parent] || []).push(c) })
    return m
  }, [cats])

  return (
    <div className="form-card">
      <div className="row between wrap"><h3 style={{ fontSize: 15 }}>إدارة الأقسام والتصنيفات ({cats.length} تصنيف في Firestore)</h3>
        <button className="btn btn-ghost btn-xs" onClick={async () => { try { const r = await restoreLeafCategories(); flash(`تمت مطابقة ${r.addedOrPreserved} تسمية نهائية (كتابات جديدة: ${r.writes}) دون حذف بيانات.`); reload() } catch (e) { flash('فشل استعادة التصنيفات: ' + (e?.message || '')) } }}>استعادة التسميات النهائية الـ381</button></div>
      <form className="form-grid two mt-2" onSubmit={async (e) => {
        e.preventDefault()
        const parentCategory = cats.find((c) => (c.slug || c.id) === f.parent)
        const level = f.parent ? (parentCategory?.level === 2 ? 3 : 2) : 1
        await saveCategory(null, { ...f, order: Number(f.order) || 100, level })
        setF({ name: '', nameEn: '', slug: '', parent: '', icon: '📦', order: 100, level: 1, enabled: true })
        flash('تمت إضافة التصنيف ✓'); reload()
      }}>
        <label className="field"><span className="flabel">الاسم العربي *</span><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="field"><span className="flabel">الاسم الإنجليزي</span><input className="input" dir="ltr" value={f.nameEn} onChange={(e) => setF({ ...f, nameEn: e.target.value })} /></label>
        <label className="field"><span className="flabel">Slug</span><input className="input" dir="ltr" value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value })} placeholder="electronics" /></label>
        <label className="field"><span className="flabel">الأب (قسم رئيسي أو فرع)</span>
          <select className="select" value={f.parent} onChange={(e) => setF({ ...f, parent: e.target.value })}>
            <option value="">— قسم رئيسي —</option>
            {roots.map((c) => <option key={c.id} value={c.slug || c.id}>{c.name}</option>)}
            {branches.map((c) => <option key={c.id} value={c.slug || c.id}>{c.name} (تصنيف فرعي)</option>)}
          </select></label>
        <label className="field"><span className="flabel">أيقونة</span><input className="input" value={f.icon} onChange={(e) => setF({ ...f, icon: e.target.value })} /></label>
        <label className="field"><span className="flabel">الترتيب</span><input className="input" type="number" value={f.order} onChange={(e) => setF({ ...f, order: e.target.value })} /></label>
        <div style={{ gridColumn: '1/-1' }}><button className="btn btn-primary" style={{ height: 42 }}>إضافة تصنيف</button></div>
      </form>

      <div className="table-wrap mt-3"><table className="dtable">
        <thead><tr><th>القسم الرئيسي</th><th>الفروع والتسميات النهائية</th><th>الحالة</th><th></th></tr></thead>
        <tbody>
          {roots.length === 0 && <tr><td colSpan={4}><div className="empty-mini">مجموعة categories فارغة — أضف أول قسم.</div></td></tr>}
          {roots.sort((a, b) => (a.order || 0) - (b.order || 0)).map((c) => (
            <tr key={c.id}>
              <td><b>{c.icon || '📦'} {c.name}</b><div className="xs muted">{c.slug}</div></td>
              <td className="xs">{(byParent[c.slug || c.id] || []).filter((s) => s.level === 2 || !s.level).map((s) => <div key={s.id}><b>{s.name}</b>{(byParent[s.slug || s.id] || []).length > 0 && <div className="muted">{(byParent[s.slug || s.id] || []).map((leaf) => leaf.name).join(' · ')}</div>}</div>) || '—'}</td>
              <td><span className={'status-dot ' + (c.enabled === false ? 'suspended' : 'active')}>{c.enabled === false ? 'معطّل' : 'مفعّل'}</span></td>
              <td><div className="row-actions">
                <button className="btn btn-ghost btn-xs" onClick={async () => { await saveCategory(c.id, { enabled: c.enabled === false }); reload() }}>{c.enabled === false ? 'تفعيل' : 'تعطيل'}</button>
                <button className="btn btn-no btn-xs" onClick={async () => { if (confirm('حذف التصنيف؟')) { await deleteCategory(c.id); reload() } }}>حذف</button>
              </div></td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  )
}

function SettingsAdmin({ settings, onSave, stores }) {
  const [f, setF] = useState({ name: settings.name || 'سوقنا', currency: settings.currency || 'YER', commission: settings.commission ?? 5, supportPhone: settings.supportEmail ? settings.supportEmail : '', announcement: settings.announcement || '' })
  return (
    <form className="form-card" onSubmit={(e) => { e.preventDefault(); onSave({ ...f, commission: Number(f.commission) || 0 }) }}>
      <h3 style={{ fontSize: 15, marginBottom: 10 }}>إعدادات المنصة</h3>
      <div className="form-grid two">
        <label className="field"><span className="flabel">اسم المنصة</span><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="field"><span className="flabel">العملة</span><input className="input" dir="ltr" value={f.currency} onChange={(e) => setF({ ...f, currency: e.target.value })} /></label>
        <label className="field"><span className="flabel">عمولة المنصة %</span><input className="input" type="number" value={f.commission} onChange={(e) => setF({ ...f, commission: e.target.value })} /></label>
        <label className="field"><span className="flabel">دعم — بريد/جوال</span><input className="input" dir="ltr" value={f.supportPhone} onChange={(e) => setF({ ...f, supportPhone: e.target.value })} /></label>
        <label className="field" style={{ gridColumn: '1/-1' }}><span className="flabel">إعلان أعلى الموقع</span><input className="input" value={f.announcement} onChange={(e) => setF({ ...f, announcement: e.target.value })} placeholder="شحن مجاني للطلبات فوق 100 ر.ي" /></label>
      </div>
      <div className="upload-warn mt-2">عدد المتاجر المسجلة: {stores.length} · المنتجات والطلبات تُدار من تبويباتها.</div>
      <button className="btn btn-primary mt-3" style={{ height: 42 }}>حفظ إعدادات المنصة</button>
    </form>
  )
}
