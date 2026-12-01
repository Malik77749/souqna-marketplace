import React, { useEffect, useState } from 'react'
import { Link, useRouter } from '../lib/core.jsx'
import { getStore, listProducts, listStores } from '../lib/db.js'
import { ProductCard, GridSkeleton } from '../components/Product.jsx'
import { Crumbs } from '../components/Layout.jsx'
import * as I from '../components/Icons.jsx'

/* Public storefront for one merchant */
export default function StorePage({ id }) {
  const [store, setStore] = useState(null)
  const [products, setProducts] = useState([])
  const [busy, setBusy] = useState(true)

  useEffect(() => {
    let alive = true
    setBusy(true)
    ;(async () => {
      try {
        const [s, p] = await Promise.all([getStore(id), listProducts({ storeId: id, status: 'published', max: 120 })])
        if (!alive) return
        setStore(s); setProducts(p)
      } catch { if (alive) setStore(null) }
      finally { if (alive) setBusy(false) }
    })()
    return () => { alive = false }
  }, [id])

  if (busy) return <div className="container page-pad"><GridSkeleton n={8} /></div>
  if (!store) return (
    <div className="container page-pad"><div className="empty">
      <div className="e-ico">🏪</div><h3>المتجر غير موجود أو موقوف</h3>
      <Link to="/stores" className="btn btn-primary">كل المتاجر</Link>
    </div></div>
  )

  return (
    <div className="container page-pad">
      <Crumbs items={[{ label: 'المتاجر', to: '/stores' }, { label: store.name }]} />
      <div className="store-hero mt-2">
        <div className="sh-cover">{store.cover && <img src={store.cover} alt="" />}</div>
        <div className="sh-body">
          <div className="sh-logo">{store.logo ? <img src={store.logo} alt="" /> : (store.name || 'م').charAt(0)}</div>
          <div className="grow">
            <div style={{ fontSize: 18, fontWeight: 800 }}>{store.name}</div>
            <div className="stat-line">
              <span>{store.category}</span><span><I.Pin width="11" height="11" /> {store.city}</span>
              <span>{products.length} منتج</span>
              <span>★ {(store.rating || 5).toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>
      {store.description && <p className="mt-2" style={{ fontSize: 13, lineHeight: 1.9, color: 'var(--muted)' }}>{store.description}</p>}

      {products.length === 0
        ? <div className="empty mt-4"><div className="e-ico">📦</div><h3>لا منتجات منشورة بعد</h3><p>سيظهر هنا كل ما ينشره التاجر بعد موافقة الإدارة.</p></div>
        : <div className="grid-products mt-3">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </div>
  )
}

/* Directory of all live stores */
export function StoresPage() {
  const [stores, setStores] = useState([])
  const [busy, setBusy] = useState(true)
  useEffect(() => {
    listStores().then((s) => { setStores(s); setBusy(false) }).catch(() => setBusy(false))
  }, [])
  return (
    <div className="container page-pad">
      <Crumbs items={[{ label: 'المتاجر' }]} />
      <h1 style={{ fontSize: 20, margin: '8px 0 14px' }}>متاجر سوقنا</h1>
      {busy ? <GridSkeleton n={6} /> : stores.length === 0
        ? <div className="empty"><div className="e-ico">🏬</div><h3>لا متاجر منشورة بعد</h3><p>كن أول تاجر على سوقنا.</p><Link to="/join" className="btn btn-primary">انضم كتاجر</Link></div>
        : <div className="grid-cards">{stores.map((s) => (
          <Link key={s.id} to={'/store/' + s.id} className="card" style={{ padding: 12 }}>
            <div className="row" style={{ gap: 10 }}>
              <div className="store-logo-sm">{s.logo ? <img src={s.logo} alt="" /> : (s.name || 'م').charAt(0)}</div>
              <div style={{ minWidth: 0 }}>
                <b style={{ fontSize: 13.5 }}>{s.name}</b>
                <div className="xs muted trunc">{s.category} · {s.city}</div>
              </div>
            </div>
          </Link>
        ))}</div>}
    </div>
  )
}
