import React, { useEffect, useMemo, useState } from 'react'
import { Link, formatAmount, discountPct, useStore } from '../lib/core.jsx'
import { productById, relatedProducts, deptBySlug, subBySlug, PRODUCTS } from '../data/catalog.js'
import { ProductCard, Art, Rail } from '../components/Product.jsx'
import { Crumbs } from '../components/Layout.jsx'
import { getProduct } from '../lib/db.js'
import { primaryProductImage, productImagesOf } from '../lib/productImages.js'
import * as I from '../components/Icons.jsx'
import { useCatalog } from '../data/CatalogProvider.jsx'

export default function Product({ id }) {
  const [liveP, setLiveP] = useState(null)
  const [loadingLive, setLoadingLive] = useState(true)
  useEffect(() => {
    let alive = true
    setLoadingLive(true); setLiveP(null)
    getProduct(id).then((x) => { if (alive) setLiveP(x ? { tone: 'slate', emoji: '🛍️', rating: 4.5, reviews: 0, sold: 0, colors: null, size: (x.sizes || [])[0] || null, dept: x.dept || '', sub: x.sub || '', ...x, imageUrl: primaryProductImage(x) } : null) }).catch(() => {}).finally(() => { if (alive) setLoadingLive(false) })
    return () => { alive = false }
  }, [id])
  const p = productById(id) || liveP
  const { addToCart, toggleWish, wishlist, markViewed, viewed, cart, address } = useStore()
  const [qty, setQty] = useState(1)
  const [color, setColor] = useState(0)
  const [size, setSize] = useState(0)
  const [tab, setTab] = useState('desc')
  const [thumb, setThumb] = useState(0)

  useEffect(() => {
    setQty(1); setColor(0); setSize(0); setThumb(0); setTab('desc')
    if (p) markViewed(p.id)
  }, [id])

  if (!p && loadingLive) return <div className="container page-pad"><div className="skeleton skeleton-card" style={{ height: 240 }} /></div>
  if (!p) {
    return (
      <div className="container page-pad">
        <div className="empty mt-4">
          <div className="e-ico">😕</div>
          <h3>المنتج غير موجود</h3>
          <p>قد يكون الرابط قديماً أو المنتج غير متوفر.</p>
          <Link to="/" className="btn btn-dark">عودة للرئيسية</Link>
        </div>
      </div>
    )
  }

  const off = discountPct(p.price, p.oldPrice)
  const wished = wishlist.includes(p.id)
  const dept = deptBySlug(p.dept)
  const sub = subBySlug(p.dept, p.sub)
  const related = relatedProducts(p, 10)
  const recent = viewed.map(productById).filter((x) => x && x.id !== p.id).slice(0, 8)
  const sizes = p.size ? [p.size, 'S', 'M', 'L', 'XL'].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4) : null
  const productImages = productImagesOf(p)
  const artVariants = [
    { emoji: p.emoji, tone: p.tone, label: 'أمامي' },
    { emoji: p.emoji, tone: 'slate', label: 'جانبي' },
    { emoji: p.emoji, tone: 'sand', label: 'العلبة' },
    { emoji: '📦', tone: 'teal', label: 'التغليف' }
  ]
  const selectedArt = artVariants[Math.min(thumb, artVariants.length - 1)]
  const galleryItems = productImages.length
    ? productImages.map((imageUrl, index) => ({ label: `الصورة ${index + 1}`, imageUrl }))
    : artVariants

  const specs = [
    ['العلامة التجارية', p.brand],
    ['القسم', dept?.name],
    ['الفئة الفرعية', sub?.name],
    ['رقم المنتج (SKU)', p.sku],
    ['البائع', p.seller],
    ['حالة المنتج', 'جديد'],
    ['التوصيل', p.express ? 'إكسبرس — خلال ساعات' : '2-4 أيام عمل'],
    ['الضمان', 'ضمان الوكيل / إرجاع 15 يوم']
  ]

  return (
    <div className="page-pad">
      <div className="container">
        <Crumbs
          items={[
            { label: 'الرئيسية', to: '/' },
            { label: dept?.name, to: '/c/' + p.dept },
            { label: sub?.name, to: `/c/${p.dept}/${p.sub}` },
            { label: p.title }
          ]}
        />

        <div className="pdp mt-2">
          {/* gallery */}
          <div className="pdp-gallery">
            <div className="pdp-main-img">
              <Art emoji={selectedArt.emoji} tone={selectedArt.tone} />
              {productImages[thumb] && <img src={productImages[thumb]} alt={`${p.title} — الصورة ${thumb + 1}`} onError={(event) => { event.currentTarget.style.display = 'none' }} />}
              {off > 0 && <span className="badge deal" style={{ position: 'absolute', top: 10, right: 10, fontSize: 12, padding: '5px 10px' }}>خصم {off}%</span>}
              <button
                className={'pcard-fav' + (wished ? ' on' : '')}
                style={{ top: 10, left: 10, width: 38, height: 38 }}
                onClick={() => toggleWish(p.id)}
                aria-label="المفضلة"
              >
                <I.Heart width="20" height="20" filled={wished} />
              </button>
            </div>
            <div className="pdp-thumbs">
              {galleryItems.map((v, i) => (
                <button key={v.label} className={'pdp-thumb' + (i === thumb ? ' on' : '')} onClick={() => setThumb(i)} aria-label={v.label}>
                  {v.imageUrl ? <img src={v.imageUrl} alt="" /> : <Art emoji={v.emoji} tone={v.tone} />}
                </button>
              ))}
            </div>
          </div>

          {/* info */}
          <div className="pdp-info">
            <span className="pdp-brand">{p.brand}</span>
            <h1 className="pdp-title">{p.title}</h1>
            <div className="pdp-rate-row">
              <span className="rate-chip"><I.Star width="11" height="11" className="star" /> {p.rating.toFixed(1)}</span>
              <span>{p.reviews.toLocaleString('en-US')} تقييم</span>
              <span>·</span>
              <span>{p.sold.toLocaleString('en-US')} تم بيعها</span>
              <Link to={'/brand/' + encodeURIComponent(p.brand)} style={{ color: 'var(--blue)', fontWeight: 700 }}>زيارة المتجر</Link>
            </div>

            <div className="pdp-price-box">
              <div className="pdp-price">
                <b>{formatAmount(p.price)}</b><span className="cur">ر.ي</span>
                {p.oldPrice > p.price && <s>{formatAmount(p.oldPrice)} ر.ي</s>}
                {off > 0 && <span className="price-off" style={{ fontSize: 14 }}>وفّر {formatAmount(p.oldPrice - p.price)} ر.ي ({off}%)</span>}
              </div>
              <p className="pdp-vat">السعر والتوفر ورسوم الشحن تقديرية في هذه النسخة التجريبية.</p>
            </div>

            {p.colors && (
              <div className="opt-row">
                <h6>اللون: <span className="muted">{['أساسي', 'بديل', 'ثالث'][color] || 'لون'}</span></h6>
                <div className="opt-list">
                  {p.colors.map((c, i) => (
                    <button key={c} className={'opt' + (i === color ? ' on' : '')} onClick={() => setColor(i)} style={{ minWidth: 40 }} aria-label={'لون ' + (i + 1)}>
                      <span style={{ display: 'inline-block', width: 16, height: 16, borderRadius: 4, background: c, border: '1px solid rgba(0,0,0,.2)', verticalAlign: 'middle' }} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sizes && (
              <div className="opt-row">
                <h6>القياس / السعة</h6>
                <div className="opt-list">
                  {sizes.map((s, i) => (
                    <button key={s} className={'opt' + (i === size ? ' on' : '')} onClick={() => setSize(i)}>{s}</button>
                  ))}
                </div>
              </div>
            )}

            <div className="pdp-actions">
              <button
                className="btn btn-primary"
                onClick={() => addToCart(p, qty, { color: p.colors ? p.colors[color] : null, size: sizes ? sizes[size] : null })}
                disabled={p.stock === 0}
              >
                <I.Cart width="18" height="18" /> {p.stock === 0 ? 'غير متوفر حالياً' : 'أضف إلى السلة'}
              </button>
              <button className={'icon-btn-lg' + (wished ? ' on' : '')} onClick={() => toggleWish(p.id)} aria-label="المفضلة">
                <I.Heart width="20" height="20" filled={wished} />
              </button>
            </div>
            {cart.some((l) => l.id === p.id) && (
              <Link to="/cart" className="btn btn-dark btn-block mt-2">إتمام الشراء — الانتقال إلى السلة</Link>
            )}

            <div className="pdp-meta">
              <div className="meta-line"><I.Truck width="17" height="17" /> {p.express ? <>توصيل <b>إكسبرس</b> — اطلب الآن ويصلك اليوم</> : <>توصيل خلال <b>2-4 أيام عمل</b></>}</div>
              <div className="meta-line"><I.Shield width="17" height="17" /> طلب تجريبي · لا تُدخل بيانات بطاقة</div>
              <div className="meta-line"><I.Check width="17" height="17" /> {p.stock > 8 ? 'متوفر في المخزون' : `باقي ${p.stock} قطع فقط في المخزون`}</div>
            </div>
          </div>

          {/* buy box */}
          <div className="pdp-buy-box">
            <div className="pdp-price" style={{ marginBottom: 8 }}>
              <b style={{ fontSize: 22 }}>{formatAmount(p.price)}</b><span className="cur">ر.ي</span>
            </div>
            <div className="buy-row"><I.Truck width="16" height="16" /> التوصيل إلى <b>{address.city}</b></div>
            <div className="buy-row"><I.Bolt width="16" height="16" /> {p.express ? 'خلال ساعات — إكسبرس' : '2-4 أيام عمل'}</div>
            <div className="divider" />
            <div className="row between mb-1">
              <span className="small bold">الكمية</span>
              <div className="qty">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="إنقاص">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(p.stock || 10, q + 1))} aria-label="زيادة">+</button>
              </div>
            </div>
            <button
              className="btn btn-primary btn-block"
              onClick={() => addToCart(p, qty, { color: p.colors ? p.colors[color] : null, size: sizes ? sizes[size] : null })}
              disabled={p.stock === 0}
            >
              أضف إلى السلة
            </button>
            <div className="divider" />
            <div className="seller-box">
              <b>البائع: {p.seller}</b>
              <span className="xs muted">تقييم البائع 4.8 · شحن سريع · إرجاع مجاني</span>
            </div>
            <div className="row wrap mt-2" style={{ gap: 6 }}>
              <span className="pay-badge">خيارات الدفع تُفعّل بعد ربط مزود محلي</span>
            </div>
          </div>
        </div>

        {/* tabs */}
        <div className="panel pad mt-3">
          <div className="tabs">
            {[['desc', 'الوصف'], ['specs', 'المواصفات'], ['reviews', 'التقييمات'], ['shipping', 'الشحن والإرجاع']].map(([k, l]) => (
              <button key={k} className={'tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>

          {tab === 'desc' && (
            <div style={{ fontSize: 13.5, lineHeight: 1.9, color: '#3a3a44' }}>
              <p>{p.title} من {p.brand} — منتج أصلي 100% يوفّر لك أداءً موثوقاً وتصميماً عصرياً.</p>
              <p>يأتي هذا المنتج ضمن تشكيلة <b>{sub?.name}</b> في قسم <b>{dept?.name}</b> في سوقنا، ويتميز بتجربة استخدام سهلة. هذا الوصف والسجل المعروض جزء من كتالوج تجريبي يحتاج مراجعة قبل البيع.</p>
              <ul style={{ paddingRight: 18, listStyle: 'disc' }}>
                <li>منتج أصلي مع ضمان الوكيل.</li>
                <li>{p.express ? 'خدمة سريعة داخل المدينة عند توفرها.' : 'مدة الشحن تقديرية وتختلف حسب المدينة ومزود التوصيل.'}</li>
                <li>إرجاع مجاني خلال 15 يوم من الاستلام.</li>
                <li>لا تتم معالجة مدفوعات إلكترونية في النسخة التجريبية.</li>
              </ul>
            </div>
          )}

          {tab === 'specs' && (
            <table className="admin-table">
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k}><th style={{ width: 200 }}>{k}</th><td>{v}</td></tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'reviews' && (
            <div>
              <div className="row wrap" style={{ gap: 20, alignItems: 'flex-start' }}>
                <div style={{ textAlign: 'center', minWidth: 130 }}>
                  <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1 }}>{p.rating.toFixed(1)}</div>
                  <div className="row" style={{ justifyContent: 'center', color: '#f5a623', gap: 2 }}>
                    {[1, 2, 3, 4, 5].map((n) => <I.Star key={n} width="15" height="15" filled={n <= Math.round(p.rating)} />)}
                  </div>
                  <div className="xs muted mt-1">{p.reviews.toLocaleString('en-US')} تقييم</div>
                </div>
                <div className="grow" style={{ minWidth: 220 }}>
                  {[{ s: 5, w: 72 }, { s: 4, w: 18 }, { s: 3, w: 6 }, { s: 2, w: 2 }, { s: 1, w: 2 }].map((r) => (
                    <div className="row" key={r.s} style={{ gap: 8, marginBottom: 6 }}>
                      <span className="xs" style={{ width: 34 }}>{r.s} ★</span>
                      <div className="stock-bar" style={{ flex: 1, background: '#eee' }}><i style={{ width: r.w + '%', background: '#f5a623' }} /></div>
                      <span className="xs muted" style={{ width: 30 }}>{r.w}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="divider" />
              {[
                ['أحمد صالح', 5, 'عرض تجريبي لتجربة صفحة المنتج.'],
                ['نجلاء عبدالله', 4, 'عرض تجريبي لتجربة صفحة المنتج.'],
                ['خالد محمد', 5, 'عرض تجريبي لتجربة صفحة المنتج.']
              ].map(([n, s, t]) => (
                <div key={n} style={{ padding: '10px 0', borderBottom: '1px solid var(--line-2)' }}>
                  <div className="row" style={{ gap: 8 }}>
                    <strong className="small">{n}</strong>
                    <span className="row" style={{ color: '#f5a623', gap: 1 }}>
                      {[1, 2, 3, 4, 5].map((x) => <I.Star key={x} width="12" height="12" filled={x <= s} />)}
                    </span>
                    <span className="xs muted">تقييم تجريبي</span>
                  </div>
                  <p className="small mt-1" style={{ color: '#46464f' }}>{t}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'shipping' && (
            <div style={{ fontSize: 13.5, lineHeight: 1.9, color: '#3a3a44' }}>
              <h4 style={{ fontSize: 14, marginBottom: 6 }}>خيارات التوصيل</h4>
              <ul style={{ paddingRight: 18, listStyle: 'disc' }}>
                <li><b>توصيل سريع:</b> داخل المدينة عند توفر الخدمة، والرسوم تقديرية.</li>
                <li><b>توصيل عادي:</b> المدة والتكلفة تُحددان بعد اعتماد شركة توصيل محلية.</li>
              </ul>
              <h4 style={{ fontSize: 14, margin: '12px 0 6px' }}>الإرجاع والاستبدال</h4>
              <p>سياسة الإرجاع ومدة الضمان تحتاجان اعتماداً محلياً قبل بدء استقبال طلبات حقيقية.</p>
            </div>
          )}
        </div>

        <Rail title="منتجات مشابهة" sub="مختارة من نفس الفئة" href={`/c/${p.dept}/${p.sub}`}>
          {related.map((x) => <ProductCard key={x.id} p={x} rail />)}
        </Rail>

        {recent.length > 0 && (
          <Rail title="شاهدته سابقاً" href="/recommended">
            {recent.map((x) => <ProductCard key={x.id} p={x} rail compact />)}
          </Rail>
        )}
      </div>
    </div>
  )
}
