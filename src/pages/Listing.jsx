import React, { useEffect, useMemo, useState } from 'react'
import { Link, formatAmount, discountPct, useStore } from '../lib/core.jsx'
import {
  PRODUCTS, DEPARTMENTS, deptBySlug, subBySlug, searchProducts, brandProducts,
  brandsOf, minMaxPrice, bestSellers, newest, topRated, onOffer
} from '../data/catalog.js'
import { ProductCard, GridSkeleton } from '../components/Product.jsx'
import { Crumbs } from '../components/Layout.jsx'
import { listProducts } from '../lib/db.js'
import { primaryProductImage } from '../lib/productImages.js'
import * as I from '../components/Icons.jsx'
import { useCatalog } from '../data/CatalogProvider.jsx'

/* ------------------------------------------------------------------ */
/* Listing engine: category sheet, search, offers, curated sheets      */
/* ------------------------------------------------------------------ */
export function Listing({ mode, dept, sub, leaf, query }) {
  const catalogRevision = useCatalog()
  const [brands, setBrands] = useState([])
  const [maxPrice, setMaxPrice] = useState(null)
  const [minRating, setMinRating] = useState(0)
  const [onlyExpress, setOnlyExpress] = useState(false)
  const [onlyDeals, setOnlyDeals] = useState(false)
  const [sort, setSort] = useState('relevance')
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(true)

  /* live catalogue from Firestore (merchant products approved by admin) */
  const [live, setLive] = useState([])
  useEffect(() => {
    listProducts({ max: 200 })
      .then((ps) => setLive(ps.map((p) => ({
        tone: p.tone || 'slate', emoji: p.emoji || '🛍️', rating: p.rating || 4.5, reviews: p.reviews || 0,
        sold: p.sold || 0, size: (p.sizes || [])[0] || null, seller: p.storeName, ...p,
        imageUrl: primaryProductImage(p)
      }))))
      .catch(() => {})
  }, [])

  /* one de-duplicated catalogue: Firestore docs win over the built-in seed */
  const ALL = useMemo(() => {
    const m = new Map()
    PRODUCTS.forEach((p) => m.set(p.id, p))
    live.forEach((p) => m.set(p.id, p))
    return [...m.values()]
  }, [live])

  const deptObj = dept ? deptBySlug(dept) : null
  const subObj = dept && sub ? subBySlug(dept, sub) : null

  const base = useMemo(() => {
    const q = (query || '').trim()
    if (mode === 'search') {
      const m = new Map()
      searchProducts(query).forEach((p) => m.set(p.id, p))
      live.forEach((p) => m.set(p.id, p))
      return [...m.values()].filter((p) => ((p.title || '') + ' ' + (p.brand || '') + ' ' + (p.storeName || '')).toLowerCase().includes(q.toLowerCase()))
    }
    if (mode === 'offers') return onOffer()
    if (mode === 'best') return bestSellers(60)
    if (mode === 'new') return newest(60)
    if (mode === 'recommended') return topRated(60)
    if (mode === 'brand') return brandProducts(query)
    let list = ALL
    if (dept) list = list.filter((p) => p.dept === dept)
    if (sub) list = list.filter((p) => p.sub === sub)
    if (leaf) list = list.filter((p) => p.title.includes(leaf) || p.sub === sub || p.brand.includes(leaf))
    return list
  }, [mode, dept, sub, leaf, query, ALL])

  /* reset filters when the target changes */
  useEffect(() => {
    setBrands([]); setMaxPrice(null); setMinRating(0); setOnlyExpress(false); setOnlyDeals(false); setSort('relevance')
    setLoading(true)
    const t = setTimeout(() => setLoading(false), 160)
    return () => clearTimeout(t)
  }, [mode, dept, sub, leaf, query, ALL])

  const priceCap = useMemo(() => minMaxPrice(base)[1], [base])
  const brandList = useMemo(() => brandsOf(base), [base])

  const filtered = useMemo(() => {
    let list = [...base]
    if (brands.length) list = list.filter((p) => brands.includes(p.brand))
    if (maxPrice != null) list = list.filter((p) => p.price <= maxPrice)
    if (minRating) list = list.filter((p) => p.rating >= minRating)
    if (onlyExpress) list = list.filter((p) => p.express)
    if (onlyDeals) list = list.filter((p) => p.oldPrice > p.price && discountPct(p.price, p.oldPrice) >= 20)
    switch (sort) {
      case 'price-asc': list.sort((a, b) => a.price - b.price); break
      case 'price-desc': list.sort((a, b) => b.price - a.price); break
      case 'rating': list.sort((a, b) => b.rating - a.rating); break
      case 'best': list.sort((a, b) => b.sold - a.sold); break
      case 'newest': list.reverse(); break
      case 'discount': list.sort((a, b) => discountPct(b.price, b.oldPrice) - discountPct(a.price, a.oldPrice)); break
      default: break
    }
    return list
  }, [base, brands, maxPrice, minRating, onlyExpress, onlyDeals, sort])

  const title =
    mode === 'search' ? `نتائج البحث عن «${query}»`
    : mode === 'offers' ? 'عروض اليوم والخصومات'
    : mode === 'best' ? 'الأكثر مبيعاً'
    : mode === 'new' ? 'وصل حديثاً'
    : mode === 'recommended' ? 'مقترح لك'
    : mode === 'brand' ? query
    : subObj ? subObj.name : deptObj ? deptObj.name : 'كل الأقسام'

  const crumbs = [{ label: 'الرئيسية', to: '/' }]
  if (mode === 'search') crumbs.push({ label: 'البحث' }, { label: query })
  else if (mode === 'brand') crumbs.push({ label: 'العلامات التجارية', to: '/categories' }, { label: query })
  else if (mode !== 'category' && mode !== 'offers') crumbs.push({ label: 'المتجر', to: '/categories' }, { label: title })
  if (mode === 'category') {
    if (deptObj) crumbs.push({ label: 'الأقسام', to: '/categories' }, { label: deptObj.name, to: '/c/' + deptObj.slug })
    if (subObj) crumbs.push({ label: subObj.name, to: `/c/${dept}/${subObj.slug}` })
    if (leaf) crumbs.push({ label: leaf })
  }

  const toggleBrand = (b) => setBrands((cur) => (cur.includes(b) ? cur.filter((x) => x !== b) : [...cur, b]))
  const activeChips = [
    ...brands.map((b) => ({ label: b, clear: () => toggleBrand(b) })),
    ...(maxPrice != null ? [{ label: `أقل من ${maxPrice} ر.ي`, clear: () => setMaxPrice(null) }] : []),
    ...(minRating ? [{ label: `${minRating}★ وأعلى`, clear: () => setMinRating(0) }] : []),
    ...(onlyExpress ? [{ label: 'إكسبرس فقط', clear: () => setOnlyExpress(false) }] : []),
    ...(onlyDeals ? [{ label: 'خصم 20%+', clear: () => setOnlyDeals(false) }] : [])
  ]
  const clearAll = () => { setBrands([]); setMaxPrice(null); setMinRating(0); setOnlyExpress(false); setOnlyDeals(false) }

  const Filters = (
    <>
      <div className="f-group">
        <h6>الفئة</h6>
        {mode === 'category' && deptObj ? (
          <ul>
            <li><Link className="f-check" to={`/c/${deptObj.slug}`} style={{ fontWeight: sub ? 500 : 800 }}>{deptObj.name} (الكل)</Link></li>
            {deptObj.subs.map((s) => (
              <li key={s.slug}>
                <Link className="f-check" to={`/c/${deptObj.slug}/${s.slug}`} style={{ fontWeight: s.slug === sub ? 800 : 500 }}>
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <ul>
            {DEPARTMENTS.slice(0, 8).map((d) => (
              <li key={d.slug}><Link className="f-check" to={'/c/' + d.slug}>{d.name}</Link></li>
            ))}
            <li><Link className="f-check" to="/categories" style={{ color: 'var(--blue)', fontWeight: 700 }}>كل الأقسام ←</Link></li>
          </ul>
        )}
      </div>

      <div className="f-group">
        <h6>السعر</h6>
        <div className="price-range">
          <input
            type="number"
            placeholder="حتى"
            value={maxPrice ?? ''}
            onChange={(e) => setMaxPrice(e.target.value === '' ? null : Number(e.target.value))}
            aria-label="أقصى سعر"
          />
          <span className="xs muted">ر.ي</span>
        </div>
        <div className="chip-row" style={{ marginTop: 8 }}>
          {[100, 300, 1000, 3000].map((v) => (
            <button key={v} className={'chip' + (maxPrice === v ? ' on' : '')} onClick={() => setMaxPrice(maxPrice === v ? null : v)}>
              أقل من {v}
            </button>
          ))}
        </div>
      </div>

      <div className="f-group">
        <h6>العلامة التجارية</h6>
        <div style={{ maxHeight: 190, overflowY: 'auto' }} className="slim">
          {brandList.map((b) => (
            <label className="f-check" key={b}>
              <input type="checkbox" checked={brands.includes(b)} onChange={() => toggleBrand(b)} />
              {b}
              <span className="cnt">{base.filter((p) => p.brand === b).length}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="f-group">
        <h6>تقييم العملاء</h6>
        {[4.5, 4, 3.5].map((r) => (
          <label className="f-check" key={r}>
            <input type="radio" name="rating" checked={minRating === r} onChange={() => setMinRating(r)} />
            {r}★ وأعلى
          </label>
        ))}
      </div>

      <div className="f-group">
        <h6>خيارات سريعة</h6>
        <label className="f-check">
          <input type="checkbox" checked={onlyExpress} onChange={(e) => setOnlyExpress(e.target.checked)} />
          توصيل إكسبرس فقط
        </label>
        <label className="f-check">
          <input type="checkbox" checked={onlyDeals} onChange={(e) => setOnlyDeals(e.target.checked)} />
          خصم 20% وأكثر
        </label>
      </div>
    </>
  )

  return (
    <div className="page-pad">
      <div className="container">
        <Crumbs items={crumbs} />

        <div className="row between wrap" style={{ margin: '10px 0 14px' }}>
          <div>
            <h1 style={{ fontSize: 22 }}>{title}</h1>
            <p className="small muted">{filtered.length} منتج متوفر — أسعار تشمل الضريبة</p>
          </div>
          {mode === 'category' && subObj && (
            <div className="chip-row" style={{ margin: 0, maxWidth: '100%' }}>
              {subObj.children.slice(0, 6).map((c) => (
                <Link key={c} className="chip" to={`/c/${dept}/${subObj.slug}/${encodeURIComponent(c)}`}>{c}</Link>
              ))}
            </div>
          )}
        </div>

        <div className="listing-layout">
          <aside className="filters filters-aside">
            <div className="row between mb-2">
              <strong style={{ fontSize: 14 }}>تصفية النتائج</strong>
              {activeChips.length > 0 && <button className="xs" style={{ color: 'var(--red)', fontWeight: 700 }} onClick={clearAll}>مسح</button>}
            </div>
            {Filters}
          </aside>

          <div>
            <div className="listing-toolbar">
              <button className="chip mobile-only-flex" onClick={() => setShowFilters(true)}>
                <I.Filter width="14" height="14" /> تصفية
              </button>
              <span className="lt-count">{filtered.length} نتيجة</span>
              <div className="sort-wrap">
                <span className="muted">ترتيب حسب</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="ترتيب">
                  <option value="relevance">الأكثر صلة</option>
                  <option value="price-asc">السعر: من الأقل</option>
                  <option value="price-desc">السعر: من الأعلى</option>
                  <option value="rating">الأعلى تقييماً</option>
                  <option value="best">الأكثر مبيعاً</option>
                  <option value="newest">الأحدث</option>
                  <option value="discount">أعلى خصم</option>
                </select>
              </div>
            </div>

            {activeChips.length > 0 && (
              <div className="chip-row">
                {activeChips.map((c) => (
                  <button key={c.label} className="chip on" onClick={c.clear}>{c.label} <span className="x">✕</span></button>
                ))}
                <button className="chip" onClick={clearAll}>مسح الكل</button>
              </div>
            )}

            {loading ? <GridSkeleton n={10} /> : filtered.length === 0 ? (
              <div className="empty">
                <div className="e-ico">🔍</div>
                <h3>لا توجد نتائج مطابقة</h3>
                <p>جرّب تعديل الفلاتر أو البحث بكلمات أخرى.</p>
                <button className="btn btn-dark" onClick={clearAll}>إعادة ضبط الفلاتر</button>
              </div>
            ) : (
              <div className="grid-products">
                {filtered.map((p) => <ProductCard key={p.id} p={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* mobile filter sheet */}
      {showFilters && (
        <>
          <div className="scrim" onClick={() => setShowFilters(false)} />
          <div className="filter-sheet">
            <div className="drawer-head">
              <strong>تصفية النتائج</strong>
              <button className="m-ico-btn" onClick={() => setShowFilters(false)} aria-label="إغلاق"><I.Close width="20" height="20" /></button>
            </div>
            <div className="filter-sheet-body slim">{Filters}</div>
            <div className="filter-sheet-foot">
              <button className="btn btn-ghost" onClick={clearAll}>مسح</button>
              <button className="btn btn-primary" onClick={() => setShowFilters(false)}>عرض {filtered.length} منتج</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* All categories page                                                 */
/* ------------------------------------------------------------------ */
export function CategoriesPage() {
  const catalogRevision = useCatalog()
  const departments = useMemo(() => DEPARTMENTS.map((d, index) => ({ ...d, enabled: true, order: d.order ?? index * 10 })), [catalogRevision])
  const [activeSlug, setActiveSlug] = useState(() => departments[0]?.slug || '')
  const activeDepartment = departments.find((d) => d.slug === activeSlug) || departments[0]
  const productCounts = useMemo(() => PRODUCTS.reduce((counts, product) => {
    counts[product.dept] = (counts[product.dept] || 0) + 1
    return counts
  }, {}), [catalogRevision])

  return (
    <div className="page-pad">
      <div className="container">
        <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'كل الأقسام' }]} />
        <div className="cat-browser-heading">
          <div>
            <p className="cat-browser-kicker">اكتشف تشكيلتنا</p>
            <h1>تسوّق حسب القسم</h1>
            <p className="small muted">اختر قسماً رئيسياً لتظهر فروعه وتصنيفاته هنا.</p>
          </div>
          <span className="cat-browser-count">{departments.length} قسماً</span>
        </div>

        {activeDepartment ? (
          <div className="cat-browser">
            <aside className="cat-browser-sidebar" aria-label="الأقسام الرئيسية">
              <div className="cat-browser-sidebar-title">الأقسام</div>
              <div className="cat-browser-departments" role="group" aria-label="اختر قسماً رئيسياً">
                {departments.map((d) => (
                  <button
                    type="button"
                    key={d.slug}
                    aria-pressed={d.slug === activeDepartment.slug}
                    className={'cat-department-tab' + (d.slug === activeDepartment.slug ? ' is-active' : '')}
                    onClick={() => setActiveSlug(d.slug)}
                  >
                    <span className="cat-department-icon" aria-hidden="true">{d.emoji}</span>
                    <span className="cat-department-name">{d.name}</span>
                    <span className="cat-department-count">{d.subs.length}</span>
                  </button>
                ))}
              </div>
            </aside>

            <section className="cat-browser-content" aria-label={`فروع ${activeDepartment.name}`}>
              <div className="cat-browser-content-head">
                <div>
                  <p className="cat-browser-kicker">تصفح الفروع</p>
                  <h2><span aria-hidden="true">{activeDepartment.emoji}</span> {activeDepartment.name}</h2>
                  <p className="small muted">{activeDepartment.subs.length} فرعاً · {productCounts[activeDepartment.slug] || 0} منتجاً في هذا القسم</p>
                </div>
                <Link to={'/c/' + activeDepartment.slug} className="cat-browser-all-link">
                  كل منتجات القسم <I.ChevronLeft width="14" height="14" />
                </Link>
              </div>

              <div className="cat-browse-grid">
                {activeDepartment.subs.map((sub) => (
                  <article className="cat-browse-card" key={sub.slug}>
                    <Link to={`/c/${activeDepartment.slug}/${sub.slug}`} className="cat-browse-card-head">
                      <span className="cat-browse-art" data-tone={sub.tone} aria-hidden="true">{sub.emoji}</span>
                      <span className="cat-browse-title-wrap">
                        <strong>{sub.name}</strong>
                        <small>{sub.children.length} تصنيفات</small>
                      </span>
                      <I.ChevronLeft width="15" height="15" />
                    </Link>
                    {sub.children.length > 0 && (
                      <div className="cat-browse-children" aria-label={`تصنيفات ${sub.name}`}>
                        {sub.children.map((child) => (
                          <Link key={child} to={`/c/${activeDepartment.slug}/${sub.slug}/${encodeURIComponent(child)}`}>
                            {child}
                          </Link>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="empty cat-browser-empty">
            <div className="e-ico">🗂️</div>
            <h3>لا توجد أقسام مفعّلة حالياً</h3>
            <p>يمكن تفعيل الأقسام من لوحة الإدارة.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export function BrandPage({ name }) {
  useCatalog()
  const list = brandProducts(name)
  return (
    <div className="page-pad">
      <div className="container">
        <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'العلامات التجارية', to: '/categories' }, { label: name }]} />
        <div className="brand-hero" style={{ marginTop: 12 }}>
          <div className="bh-logo">{name.slice(0, 2).toUpperCase()}</div>
          <div>
            <h1>{name}</h1>
            <p>{list.length} منتج متوفر · بائع موثّق · ضمان الأصالة</p>
          </div>
          <Link to="/offers" className="btn btn-primary" style={{ marginRight: 'auto' }}>عروض العلامة</Link>
        </div>
        <div className="grid-products mt-3">
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        {list.length === 0 && (
          <div className="empty mt-3"><div className="e-ico">🏷️</div><h3>لا توجد منتجات لهذه العلامة</h3><p>جرّب علامة أخرى من صفحة الأقسام.</p></div>
        )}
      </div>
    </div>
  )
}
