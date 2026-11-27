import React, { useMemo, useState } from 'react'
import { Link, sar, useStore } from '../lib/core.jsx'
import { DEPARTMENTS, PRODUCTS } from '../data/catalog.js'
import { Crumbs } from '../components/Layout.jsx'
import * as I from '../components/Icons.jsx'

/* Read categories with the admin overrides applied */
export function useCats() {
  const { catOverrides } = useStore()
  return useMemo(() => {
    const list = DEPARTMENTS.map((d, i) => ({
      ...d,
      enabled: catOverrides[d.slug]?.enabled !== false,
      order: catOverrides[d.slug]?.order ?? i * 10
    }))
    return list.filter((d) => d.enabled).sort((a, b) => a.order - b.order)
  }, [catOverrides])
}

export default function Admin() {
  const { catOverrides, setCatOverride, toast, orders, clearCart } = useStore()
  const [tab, setTab] = useState('categories')
  const cats = useCats()

  const allCats = useMemo(
    () => DEPARTMENTS.map((d, i) => ({ ...d, enabled: catOverrides[d.slug]?.enabled !== false, order: catOverrides[d.slug]?.order ?? i * 10 }))
      .sort((a, b) => a.order - b.order),
    [catOverrides]
  )

  const move = (slug, dir) => {
    const idx = allCats.findIndex((c) => c.slug === slug)
    const swap = idx + dir
    if (swap < 0 || swap >= allCats.length) return
    const a = allCats[idx]
    const b = allCats[swap]
    setCatOverride(a.slug, { order: b.order })
    setCatOverride(b.slug, { order: a.order })
    toast('تم تحديث الترتيب', '✓')
  }

  const stats = [
    ['الأقسام الرئيسية', allCats.length, '🗂️'],
    ['الأقسام الفرعية', DEPARTMENTS.reduce((n, d) => n + d.subs.length, 0), '📁'],
    ['التصنيفات الفرعية', DEPARTMENTS.reduce((n, d) => n + d.subs.reduce((m, s) => m + s.children.length, 0), 0), '🏷️'],
    ['المنتجات', PRODUCTS.length, '📦'],
    ['الطلبات', orders.length, '🧾'],
    ['أقسام معطّلة', allCats.filter((c) => !c.enabled).length, '⛔']
  ]

  return (
    <div className="page-pad">
      <div className="container">
        <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'حسابي', to: '/account' }, { label: 'لوحة التحكم' }]} />
        <div className="row between wrap" style={{ margin: '10px 0 14px' }}>
          <h1 style={{ fontSize: 22 }}>لوحة التحكم</h1>
          <span className="pill-note">وضع العرض — التغييرات تُحفظ في متصفحك</span>
        </div>

        <div className="dept-strip mb-3">
          {stats.map(([label, val, ico]) => (
            <div className="dept-pill" key={label} style={{ textAlign: 'right' }}>
              <span style={{ fontSize: 18 }}>{ico}</span>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{val}</div>
              <div className="xs muted" style={{ fontWeight: 500 }}>{label}</div>
            </div>
          ))}
        </div>

        <div className="admin-tabs">
          {[['categories', 'الأقسام والتصنيفات'], ['products', 'المنتجات'], ['orders', 'الطلبات']].map(([k, l]) => (
            <button key={k} className={'chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>

        {tab === 'categories' && (
          <div>
            <div className="panel pad mb-2">
              <div className="row between mb-2">
                <strong style={{ fontSize: 14 }}>ترتيب وتفعيل الأقسام</strong>
                <span className="xs muted">الأقسام المعطّلة تختفي من واجهة المتجر</span>
              </div>
              {allCats.map((d, i) => (
                <div className="row" key={d.slug} style={{ gap: 8, padding: '9px 0', borderBottom: '1px solid var(--line-2)' }}>
                  <span style={{ fontSize: 18 }}>{d.emoji}</span>
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{d.name}</div>
                    <div className="xs muted">{d.subs.length} أقسام فرعية · {PRODUCTS.filter((p) => p.dept === d.slug).length} منتج · <Link to={'/c/' + d.slug} style={{ color: 'var(--blue)' }}>عرض</Link></div>
                  </div>
                  <button className="sec-arrow" onClick={() => move(d.slug, -1)} disabled={i === 0} aria-label="أعلى">▲</button>
                  <button className="sec-arrow" onClick={() => move(d.slug, 1)} disabled={i === allCats.length - 1} aria-label="أسفل">▼</button>
                  <button
                    className={'qtoggle' + (d.enabled ? ' on' : '')}
                    onClick={() => { setCatOverride(d.slug, { enabled: !d.enabled }); toast(d.enabled ? 'تم تعطيل القسم' : 'تم تفعيل القسم', '✓') }}
                    aria-label={d.enabled ? 'تعطيل' : 'تفعيل'}
                    aria-pressed={d.enabled}
                  ><i /></button>
                </div>
              ))}
            </div>

            <div className="panel pad">
              <strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>شجرة التصنيفات</strong>
              <div style={{ maxHeight: 420, overflowY: 'auto' }} className="slim">
                <table className="admin-table">
                  <thead><tr><th>القسم</th><th>الفرع</th><th>التصنيفات الفرعية</th><th>منتجات</th></tr></thead>
                  <tbody>
                    {DEPARTMENTS.flatMap((d) => d.subs.map((s) => (
                      <tr key={d.slug + s.slug}>
                        <td>{d.emoji} {d.name}</td>
                        <td><Link to={`/c/${d.slug}/${s.slug}`} style={{ color: 'var(--blue)' }}>{s.name}</Link></td>
                        <td className="xs muted">{s.children.join(' · ')}</td>
                        <td><span className="tag-mini on">{PRODUCTS.filter((p) => p.dept === d.slug && p.sub === s.slug).length}</span></td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="panel pad" style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr><th>المنتج</th><th>العلامة</th><th>القسم</th><th>السعر</th><th>المخزون</th><th>التقييم</th><th>الحالة</th></tr>
              </thead>
              <tbody>
                {PRODUCTS.slice(0, 60).map((p) => (
                  <tr key={p.id}>
                    <td style={{ maxWidth: 260 }}>
                      <Link to={'/p/' + p.id} style={{ color: '#101018' }}>{p.emoji} {p.title.slice(0, 46)}{p.title.length > 46 ? '…' : ''}</Link>
                    </td>
                    <td>{p.brand}</td>
                    <td className="xs">{p.dept}/{p.sub}</td>
                    <td className="bold">{sar(p.price)}</td>
                    <td>{p.stock}</td>
                    <td>{p.rating}★</td>
                    <td><span className={'tag-mini ' + (p.stock > 0 ? 'on' : 'off')}>{p.stock > 0 ? 'متوفر' : 'نفد'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="xs muted mt-2">يتم عرض أول 60 منتجاً من أصل {PRODUCTS.length}.</p>
          </div>
        )}

        {tab === 'orders' && (
          <div className="panel pad">
            {orders.length === 0 ? (
              <p className="small muted">لا توجد طلبات بعد. أنشئ طلباً عبر صفحة السلة لتظهر هنا.</p>
            ) : (
              <table className="admin-table">
                <thead><tr><th>رقم الطلب</th><th>التاريخ</th><th>العميل</th><th>المنتجات</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="bold">{o.id}</td>
                      <td>{new Date(o.date).toLocaleDateString('ar-SA')}</td>
                      <td>{o.address?.name || '—'}</td>
                      <td>{o.items.length}</td>
                      <td className="bold">{sar(o.total)}</td>
                      <td><span className="tag-mini on">{o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
