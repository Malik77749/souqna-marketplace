import React, { useEffect, useMemo, useState } from 'react'
import { Link, formatAmount, discountPct, useStore } from '../lib/core.jsx'
import { DEPARTMENTS, PRODUCTS, bestSellers, onOffer, newest, topRated, productById, productsOfDept } from '../data/catalog.js'
import { ProductCard, Rail, HeroSlider, Countdown, Art } from '../components/Product.jsx'
import * as I from '../components/Icons.jsx'
import { useCatalog } from '../data/CatalogProvider.jsx'

export default function Home() {
  const catalogRevision = useCatalog()
  const { viewed, address } = useStore()
  const deals = useMemo(() => onOffer().slice(0, 10), [catalogRevision])
  const sellers = useMemo(() => bestSellers(12), [catalogRevision])
  const fresh = useMemo(() => newest(10), [catalogRevision])
  const rated = useMemo(() => topRated(10), [catalogRevision])
  const recent = viewed.map(productById).filter(Boolean).slice(0, 10)
  const flash = useMemo(() => [...onOffer()].sort((a, b) => discountPct(b.price, b.oldPrice) - discountPct(a.price, a.oldPrice)).slice(0, 5), [catalogRevision])
  const express = useMemo(() => PRODUCTS.filter((p) => p.express).slice(0, 10), [catalogRevision])
  const grocery = useMemo(() => productsOfDept('grocery').slice(0, 10), [catalogRevision])

  return (
    <div className="page-pad">
      <div className="container">
        {/* ---------- express benefit strip ---------- */}
        <div className="row wrap" style={{ gap: 8, padding: '10px 0 2px', fontSize: 11.5, fontWeight: 600, color: '#4a4a55' }}>
          <span className="pill-note"><I.Bolt width="13" height="13" /> توصيل إكسبرس خلال ساعات</span>
          <span className="pill-note"><I.Shield width="13" height="13" /> طلب تجريبي بلا تحصيل مالي</span>
          <span className="pill-note"><I.Truck width="13" height="13" /> توصيل مجاني فوق 200 ر.ي</span>
          <span className="pill-note pill-warn">↩ إرجاع مجاني خلال 15 يوم</span>
        </div>

        {/* ---------- hero ---------- */}
        <div className="hero">
          <HeroSlider />
          <div className="hero-side">
            <Link to="/c/electronics/mobiles" className="side-card" style={{ background: 'linear-gradient(150deg,#1b4dbb,#2f6ff0)', color: '#fff' }}>
              <b>عروض الجوالات</b>
              <small>خصم حتى 50%</small>
              <span className="sc-emoji">📱</span>
            </Link>
            <Link to="/c/home/small-appliances" className="side-card" style={{ background: 'linear-gradient(150deg,#0f6b46,#199b63)', color: '#fff' }}>
              <b>أجهزة المطبخ</b>
              <small>خصم حتى 60%</small>
              <span className="sc-emoji">☕</span>
            </Link>
            <Link to="/c/grocery" className="side-card side-lg" style={{ background: 'linear-gradient(150deg,#8a5a00,#c98a00)', color: '#fff' }}>
              <b>مقاضي يومية بأسعار تجريبية</b>
              <small>توصيل في نفس اليوم</small>
              <span className="sc-emoji">🛒</span>
            </Link>
          </div>
        </div>

        {/* ---------- category icon rail ---------- */}
        <section className="section" style={{ marginTop: 18 }}>
          <div className="section-head">
            <h2 className="section-title">تسوق حسب القسم<I.ChevronLeft width="0" height="0" /></h2>
            <Link to="/categories" className="see-all">كل الأقسام <I.ChevronLeft width="13" height="13" /></Link>
          </div>
          <div className="cat-rail slim">
            {DEPARTMENTS.map((d) => (
              <Link to={'/c/' + d.slug} className="cat-tile" key={d.slug}>
                <span className="ct-img" style={{ fontSize: 30 }}>{d.emoji}</span>
                <span>{d.name}</span>
              </Link>
            ))}
            <Link to="/offers" className="cat-tile">
              <span className="ct-img" style={{ background: '#fff5f6', borderColor: 'var(--red)', fontSize: 28 }}>🔥</span>
              <span>عروض اليوم</span>
            </Link>
          </div>
        </section>

        {/* ---------- quick deal tiles ---------- */}
        <section className="section">
          <div className="section-head">
            <h2 className="section-title">عروض لفترة محدودة<span className="st-sub">خصومات تنتهي قريباً</span></h2>
            <Link to="/offers" className="see-all">عرض الكل <I.ChevronLeft width="13" height="13" /></Link>
          </div>
          <div className="rail slim">
            {deals.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} rail />)}
          </div>
        </section>

        {/* ---------- flash deals with countdown ---------- */}
        <section className="section">
          <div className="deal-block">
            <div className="deal-head">
              <h3>⚡ عروض برق — تنتهي قريباً</h3>
              <Countdown hours={9} />
              <Link to="/offers" className="see-all" style={{ background: '#fff', color: 'var(--red)' }}>كل العروض</Link>
            </div>
            <div className="deal-grid">
              {flash.map((p) => (
                <Link to={'/p/' + p.id} className="deal-card" key={p.id}>
                  <div className="dm"><Art emoji={p.emoji} tone={p.tone} /></div>
                  <div className="db">
                    <div className="dt">{p.title}</div>
                    <div className="dp">
                      <b>{formatAmount(p.price)}</b> <s>{formatAmount(p.oldPrice)}</s>
                      <span style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--red)' }}>-{discountPct(p.price, p.oldPrice)}%</span>
                    </div>
                    <div className="stock-bar"><i style={{ width: Math.min(96, 30 + p.reviews % 60) + '%' }} /></div>
                    <div className="xs muted" style={{ marginTop: 4 }}>{p.stock > 0 ? `باقي ${p.stock} قطع بس` : 'نفدت الكمية'}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- promo bento ---------- */}
        <section className="section">
          <div className="bento">
            <Link to="/c/electronics/laptops" className="bento-card big" style={{ background: 'linear-gradient(140deg,#101018,#2b2b3d 60%,#4a4a68)', minHeight: 150 }}>
              <span className="bc-emoji">💻</span>
              <span className="pill">خصم حتى 150 ر.ي</span>
              <b>لابتوبات بأقل أسعار السنة</b>
              <small>كود LAPTOPS150 — لأجهزة مختارة</small>
            </Link>
            <Link to="/c/fashion" className="bento-card" style={{ background: 'linear-gradient(140deg,#7a1f45,#c2417a)' }}>
              <span className="bc-emoji">👗</span>
              <b>أزياء النساء</b>
              <small>خصم يبدأ من 50%</small>
            </Link>
            <Link to="/c/electronics/tvs" className="bento-card" style={{ background: 'linear-gradient(140deg,#0d3d63,#1b6fa8)' }}>
              <span className="bc-emoji">📺</span>
              <b>تلفزيونات ذكية</b>
              <small>خصم حتى 45%</small>
            </Link>
            <Link to="/c/beauty" className="bento-card" style={{ background: 'linear-gradient(140deg,#5b1a3a,#a83268)' }}>
              <span className="bc-emoji">💄</span>
              <b>الجمال والعطور</b>
              <small>خصم إضافي 15%</small>
            </Link>
            <Link to="/c/baby" className="bento-card" style={{ background: 'linear-gradient(140deg,#0d5c5c,#1aa3a3)' }}>
              <span className="bc-emoji">🍼</span>
              <b>مستلزمات البيبي</b>
              <small>عروض حتى 55%</small>
            </Link>
          </div>
        </section>

        {/* ---------- best sellers ---------- */}
        <Rail title="الأكثر مبيعاً" sub="اختيارات العملاء هذا الأسبوع" href="/best-sellers" grid>
          {sellers.map((p) => <ProductCard key={p.id} p={p} rail />)}
        </Rail>

        {/* ---------- express section ---------- */}
        <section className="section">
          <div className="section-head">
            <h2 className="section-title">توصيل إكسبرس ⚡<span className="st-sub">يوصلك اليوم — إلى {address.city}</span></h2>
            <Link to="/new" className="see-all">المزيد <I.ChevronLeft width="13" height="13" /></Link>
          </div>
          <div className="rail slim">
            {express.map((p) => <ProductCard key={p.id} p={p} rail />)}
          </div>
        </section>

        {/* ---------- department strip ---------- */}
        <section className="section">
          <div className="section-head"><h2 className="section-title">تسوق كل الأقسام</h2></div>
          <div className="dept-strip">
            {DEPARTMENTS.map((d) => (
              <Link to={'/c/' + d.slug} key={d.slug} className="dept-pill">
                <span>{d.emoji}</span>{d.name}
              </Link>
            ))}
          </div>
        </section>

        {/* ---------- grocery carousel ---------- */}
        <Rail title="المقاضي في دقائق" sub="بقالة وأسعار الجملة" href="/c/grocery">
          {grocery.map((p) => <ProductCard key={p.id} p={p} rail />)}
        </Rail>

        {/* ---------- fresh arrivals ---------- */}
        <Rail title="وصل حديثاً" sub="أحدث المنتجات في سوقنا" href="/new">
          {fresh.map((p) => <ProductCard key={p.id} p={p} rail />)}
        </Rail>

        {/* ---------- brands ---------- */}
        <section className="section">
          <div className="section-head"><h2 className="section-title">تسوق أشهر العلامات</h2></div>
          <div className="brand-strip slim">
            {['Apple', 'Samsung', 'Sony', 'Nike', 'Adidas', 'Dior', 'Philips', 'Nespresso', 'LEGO', 'Anker', 'Ray-Ban', 'Casio'].map((b) => (
              <Link to={'/brand/' + encodeURIComponent(b)} key={b} className="brand-chip">{b}</Link>
            ))}
          </div>
        </section>

        {/* ---------- recently viewed ---------- */}
        {recent.length > 0 && (
          <Rail title="شاهدته سابقاً" sub="أكمل من حيث توقفت" href="/recommended">
            {recent.map((p) => <ProductCard key={p.id} p={p} rail compact />)}
          </Rail>
        )}

        {/* ---------- top rated ---------- */}
        <Rail title="الأعلى تقييماً" sub="تقييمات تجريبية للمنتجات" href="/recommended">
          {rated.map((p) => <ProductCard key={p.id} p={p} rail />)}
        </Rail>
      </div>
    </div>
  )
}
