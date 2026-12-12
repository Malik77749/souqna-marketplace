import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, formatAmount, discountPct, useStore } from '../lib/core.jsx'
import { primaryProductImage } from '../lib/productImages.js'
import * as I from './Icons.jsx'

/* ------------------------------------------------------------------ */
/* Lazily painted product art (no external image requests)             */
/* ------------------------------------------------------------------ */
export function Art({ emoji, tone = 'slate', badge = null, className = '', num }) {
  return (
    <div className={'art tone-' + tone + ' ' + className}>
      <span className="art-shadow" />
      <span className="art-emoji">{emoji}</span>
      {num && <span className="art-num">{num}</span>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Product card                                                        */
/* ------------------------------------------------------------------ */
export function ProductCard({ p, rail = false, compact = false }) {
  const { addToCart, toggleWish, wishlist } = useStore()
  const wished = wishlist.includes(p.id)
  const off = discountPct(p.price, p.oldPrice)
  const imageUrl = primaryProductImage(p)
  const badgeText =
    p.badge === 'bestseller' ? 'الأكثر مبيعاً' :
    p.badge === 'exclusive' ? 'حصري على سوقنا' :
    p.badge === 'new' ? 'جديد' : null

  return (
    <article className={'pcard' + (rail ? ' rail-card' : '') + (p.stock === 0 ? ' pcard-oos' : '')}>
      <Link to={'/p/' + p.id} className="pcard-media" aria-label={p.title}>
        <Art emoji={p.emoji} tone={p.tone} />
        {imageUrl && <img src={imageUrl} alt={p.title} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }} />}
        <div className="pcard-badges">
          {off > 0 && <span className="badge deal">خصم {off}%</span>}
          {badgeText && <span className={'badge ' + p.badge}>{badgeText}</span>}
          {p.express && <span className="badge express">إكسبرس ⚡</span>}
          {p.stock === 0 && <span className="badge oos">نفدت الكمية</span>}
        </div>
      </Link>

      <button
        className={'pcard-fav' + (wished ? ' on' : '')}
        onClick={() => toggleWish(p.id)}
        aria-label={wished ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
        aria-pressed={wished}
      >
        <I.Heart width="16" height="16" filled={wished} />
      </button>

      <div className="pcard-body">
        <span className="pcard-brand">{p.brand}</span>
        <Link to={'/p/' + p.id} className="pcard-title">{p.title}</Link>

        <div className="pcard-rate">
          <span className="rate-chip"><I.Star width="10" height="10" className="star" /> {p.rating.toFixed(1)}</span>
          <span>({p.reviews.toLocaleString('en-US')})</span>
        </div>

        {p.colors && (
          <div className="pcard-swatch">
            {p.colors.slice(0, 4).map((c) => (
              <span className="swatch" key={c} style={{ background: c }} />
            ))}
            {p.colors.length > 4 && <span className="swatch-more">+{p.colors.length - 4}</span>}
          </div>
        )}

        <div className="pcard-price">
          <span className="price-now">{formatAmount(p.price)} <span className="cur">ر.ي</span></span>
          {p.oldPrice > p.price && <s className="price-old">{formatAmount(p.oldPrice)}</s>}
        </div>

        {!compact && (
          <div className="pcard-deliv">
            {p.express ? <><I.Bolt width="11" height="11" /> توصيل <b>خلال ساعات</b></> : <><I.Truck width="11" height="11" /> توصيل خلال <b>2-4 أيام</b></>}
          </div>
        )}
        {p.stock > 0 && p.stock <= 8 && <div className="pcard-deliv" style={{ color: 'var(--red)', fontWeight: 700 }}>باقي {p.stock} قطع فقط</div>}

        <button
          className="pcard-add"
          onClick={() => addToCart(p)}
          disabled={p.stock === 0}
        >
          <I.Cart width="14" height="14" /> {p.stock === 0 ? 'غير متوفر' : 'أضف للسلة'}
        </button>
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------ */
/* Section shell with horizontal rail + arrows                         */
/* ------------------------------------------------------------------ */
export function Rail({ title, sub, href, children, grid = false }) {
  const ref = useRef(null)
  const scrollBy = (dir) => {
    if (!ref.current) return
    ref.current.scrollBy({ left: dir * (ref.current.clientWidth * 0.8), behavior: 'smooth' })
  }
  return (
    <section className="section">
      <div className="section-head">
        <h2 className="section-title">
          {title}
          {sub && <span className="st-sub">{sub}</span>}
        </h2>
        {grid ? (
          <div className="sec-arrows">
            <button className="sec-arrow" onClick={() => scrollBy(1)} aria-label="السابق"><I.ChevronRight width="16" height="16" /></button>
            <button className="sec-arrow" onClick={() => scrollBy(-1)} aria-label="التالي"><I.ChevronLeft width="16" height="16" /></button>
          </div>
        ) : null}
        {href && <Link to={href} className="see-all">عرض الكل <I.ChevronLeft width="13" height="13" /></Link>}
      </div>
      <div className="rail slim" ref={ref}>{children}</div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Countdown                                                           */
/* ------------------------------------------------------------------ */
export function useCountdown(hours = 10) {
  const target = useMemo(() => Date.now() + hours * 3600 * 1000 + 37 * 60 * 1000, [hours])
  const [left, setLeft] = useState(target - Date.now())
  useEffect(() => {
    const t = setInterval(() => setLeft(Math.max(0, target - Date.now())), 1000)
    return () => clearInterval(t)
  }, [target])
  const s = Math.floor(left / 1000)
  return { h: String(Math.floor(s / 3600)).padStart(2, '0'), m: String(Math.floor((s % 3600) / 60)).padStart(2, '0'), s: String(s % 60).padStart(2, '0') }
}

export function Countdown({ hours = 10, light = false }) {
  const { h, m, s } = useCountdown(hours)
  return (
    <div className="countdown" aria-label={`ينتهي خلال ${h}:${m}:${s}`}>
      <span className="cd-cell" style={light ? { background: '#101018' } : undefined}>{h}<small>ساعة</small></span>
      <span className="cd-cell" style={light ? { background: '#101018' } : undefined}>{m}<small>دقيقة</small></span>
      <span className="cd-cell" style={light ? { background: '#101018' } : undefined}>{s}<small>ثانية</small></span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Hero slider                                                         */
/* ------------------------------------------------------------------ */
const SLIDES = [
  {
    kicker: 'أسبوع التخفيضات',
    title: 'جهّز نفسك للتخييم',
    sub: 'خيام وكراسي وشنط ظهر وأكثر — خصم حتى 70%',
    cta: 'تسوق رحلاتك',
    to: '/c/sports/camping',
    bg: 'linear-gradient(115deg,#0f3d2e 0%,#1d6b4a 55%,#2f9d6b 100%)',
    emoji: '⛺'
  },
  {
    kicker: 'عروض حصرية',
    title: 'أقل أسعار السنة على الجوالات',
    sub: 'آيفون وسامسونج وشاومي بأسعار ما تتكرر',
    cta: 'تصفح الجوالات',
    to: '/c/electronics/mobiles',
    bg: 'linear-gradient(115deg,#101018 0%,#2a2a3d 55%,#1b4dbb 100%)',
    emoji: '📱'
  },
  {
    kicker: 'كل ما يحتاجه منزلك',
    title: 'خصم حتى 60% على الأجهزة',
    sub: 'قلايات هوائية، ماكينات قهوة، مكانس وأكثر',
    cta: 'جهّز مطبخك',
    to: '/c/home/small-appliances',
    bg: 'linear-gradient(115deg,#5b1a10 0%,#a8321c 55%,#e6861d 100%)',
    emoji: '☕'
  },
  {
    kicker: 'الجمال والعطور',
    title: 'عطور فاخرة بأسعار سوقنا',
    sub: 'ديور، شانيل، عود فاخر — مع توصيل سريع',
    cta: 'اكتشف التشكيلة',
    to: '/c/beauty/perfumes',
    bg: 'linear-gradient(115deg,#3a1024 0%,#7a1f45 55%,#c2417a 100%)',
    emoji: '🧴'
  },
  {
    kicker: 'البقالة في دقائق',
    title: 'المقاضي تبدأ من ١ ريال',
    sub: 'أرز، تمر، حليب، مياه — بأسعار الجملة',
    cta: 'اشترِ المقاضي',
    to: '/c/grocery',
    bg: 'linear-gradient(115deg,#123a1f 0%,#1f6b33 55%,#63a72c 100%)',
    emoji: '🛒'
  }
]

export function HeroSlider() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 5200)
    return () => clearInterval(t)
  }, [paused])

  return (
    <div
      className="slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {SLIDES.map((s, idx) => (
        <div className={'slide' + (idx === i ? ' on' : '')} key={s.title} style={{ background: s.bg }} aria-hidden={idx !== i}>
          <div className="slide-inner">
            <div className="slide-copy">
              <span className="slide-kicker">{s.kicker}</span>
              <h2 className="slide-title">{s.title}</h2>
              <p className="slide-sub">{s.sub}</p>
              <Link to={s.to} className="slide-cta">{s.cta} <I.ChevronLeft width="14" height="14" /></Link>
            </div>
            <div className="slide-art">{s.emoji}</div>
          </div>
        </div>
      ))}
      <button className="slider-arrow prev" onClick={() => setI((i - 1 + SLIDES.length) % SLIDES.length)} aria-label="العرض السابق">
        <I.ChevronRight width="18" height="18" />
      </button>
      <button className="slider-arrow next" onClick={() => setI((i + 1) % SLIDES.length)} aria-label="العرض التالي">
        <I.ChevronLeft width="18" height="18" />
      </button>
      <div className="slider-dots">
        {SLIDES.map((s, idx) => (
          <i key={s.title} className={idx === i ? 'on' : ''} onClick={() => setI(idx)} role="button" aria-label={`الشريحة ${idx + 1}`} />
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Card skeleton                                                       */
/* ------------------------------------------------------------------ */
export function CardSkeleton() {
  return (
    <div className="sk-card">
      <div className="sk sk-img" />
      <div className="sk-body">
        <div className="sk sk-line" style={{ width: '40%' }} />
        <div className="sk sk-line" style={{ width: '95%' }} />
        <div className="sk sk-line" style={{ width: '70%' }} />
        <div className="sk sk-line" style={{ width: '55%', height: 18 }} />
      </div>
    </div>
  )
}

export function GridSkeleton({ n = 10 }) {
  return (
    <div className="grid-products">
      {Array.from({ length: n }).map((_, i) => <CardSkeleton key={i} />)}
    </div>
  )
}
