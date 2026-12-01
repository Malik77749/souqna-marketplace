import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useRouter, useStore } from '../lib/core.jsx'
import { DEPARTMENTS, searchProducts, brandProducts, BRAND_LIST } from '../data/catalog.js'
import * as I from './Icons.jsx'
import { useCatalog } from '../data/CatalogProvider.jsx'

/* ------------------------------------------------------------------ */
/* Desktop + Mobile Header with mega menu, drawer, live search         */
/* ------------------------------------------------------------------ */
export function Header() {
  const catalogRevision = useCatalog()
  const { navigate, path } = useRouter()
  const { cartCount, wishlist, address } = useStore()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [mega, setMega] = useState(null)
  const [drawer, setDrawer] = useState(false)
  const [activeDept, setActiveDept] = useState(DEPARTMENTS[0].slug)
  const boxRef = useRef(null)

  const suggestions = useMemo(() => (q.trim().length > 0 ? searchProducts(q).slice(0, 6) : []), [q, catalogRevision])
  const brandHits = useMemo(
    () => (q.trim().length > 1 ? BRAND_LIST.filter((b) => b.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 3) : []),
    [q, catalogRevision],
  )

  useEffect(() => {
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('lock-scroll', drawer)
    return () => document.body.classList.remove('lock-scroll')
  }, [drawer])

  const submit = (e) => {
    e.preventDefault()
    setOpen(false)
    navigate('/search?q=' + encodeURIComponent(q))
  }

  const go = (to) => { setOpen(false); navigate(to) }

  const activeDeptObj = DEPARTMENTS.find((d) => d.slug === activeDept)

  return (
    <>
      <header className="site-header">
        {/* ---------- desktop ---------- */}
        <div className="header-main hide-desk">
          <div className="container">
            <div className="header-row">
              <Link to="/" className="logo" aria-label="سوقنا - الصفحة الرئيسية">
                <span className="logo-mark">س</span>
                <span>
                  سوقنا
                  <span className="logo-sub">SOUQNA</span>
                </span>
              </Link>

              <button className="loc-btn" onClick={() => navigate('/account')}>
                <I.Pin width="15" height="15" />
                <span>التوصيل إلى: {address.city}</span>
                <I.ChevronDown width="13" height="13" />
              </button>

              <div className="searchbar" ref={boxRef}>
                <select className="search-cat" aria-label="البحث في قسم">
                  <option>كل الأقسام</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d.slug}>{d.name}</option>
                  ))}
                </select>
                <input
                  className="search-input"
                  placeholder="ما الذي تبحث عنه؟"
                  value={q}
                  onChange={(e) => { setQ(e.target.value); setOpen(true) }}
                  onFocus={() => setOpen(true)}
                  onKeyDown={(e) => e.key === 'Enter' && submit(e)}
                  aria-label="بحث"
                />
                <button className="search-go" onClick={submit} aria-label="ابحث">
                  <I.Search width="18" height="18" />
                </button>

                {open && (q.trim() || brandHits.length > 0) && (
                  <div className="suggest">
                    <div className="suggest-head">اقتراحات البحث</div>
                    {brandHits.map((b) => (
                      <button key={b} className="suggest-item" onClick={() => go('/brand/' + encodeURIComponent(b))}>
                        <I.Spark width="15" height="15" /> {b}
                        <span className="si-type">علامة تجارية</span>
                      </button>
                    ))}
                    {suggestions.map((p) => (
                      <button key={p.id} className="suggest-item" onClick={() => go('/p/' + p.id)}>
                        <span>{p.emoji}</span>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</span>
                        <span className="si-type">{p.price} ر.ي</span>
                      </button>
                    ))}
                    {suggestions.length === 0 && brandHits.length === 0 && (
                      <div className="suggest-empty">لا توجد نتائج مطابقة — جرّب كلمة أخرى</div>
                    )}
                    <button className="suggest-item" style={{ fontWeight: 800 }} onClick={(e) => submit(e)}>
                      <I.Search width="15" height="15" /> عرض كل النتائج عن «{q}»
                    </button>
                  </div>
                )}
              </div>

              <div className="header-actions">
                <button className="ha-btn" onClick={() => navigate('/me')}>
                  <I.User width="19" height="19" />
                  <span className="ha-label">أنا</span>
                </button>
                <button className="ha-btn" onClick={() => navigate('/wishlist')}>
                  <I.Heart width="19" height="19" />
                  <span className="ha-label">المفضلة</span>
                  {wishlist.length > 0 && <span className="ha-count">{wishlist.length}</span>}
                </button>
                <button className="ha-btn" onClick={() => navigate('/cart')}>
                  <I.Cart width="19" height="19" />
                  <span className="ha-label">السلة</span>
                  {cartCount > 0 && <span className="ha-count">{cartCount}</span>}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ---------- mobile ---------- */}
        <div className="m-header hide-mob">
          <div className="mrow1">
            <button className="m-ico-btn" onClick={() => setDrawer(true)} aria-label="القائمة">
              <I.Menu width="22" height="22" />
            </button>
            <Link to="/" className="m-logo">سوقنا</Link>
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="m-loc">
                <I.Pin width="12" height="12" /> {address.city}
                <I.ChevronDown width="11" height="11" />
              </div>
            </div>
            <button className="m-ico-btn" style={{ position: 'relative' }} onClick={() => navigate('/wishlist')} aria-label="المفضلة">
              <I.Heart width="21" height="21" />
              {wishlist.length > 0 && <span className="ha-count" style={{ boxShadow: 'none' }}>{wishlist.length}</span>}
            </button>
            <button className="m-ico-btn" style={{ position: 'relative' }} onClick={() => navigate('/cart')} aria-label="السلة">
              <I.Cart width="21" height="21" />
              {cartCount > 0 && <span className="ha-count" style={{ boxShadow: 'none' }}>{cartCount}</span>}
            </button>
          </div>
          <div className="m-search-row">
            <div className="m-search" onClick={() => navigate('/search')}>
              <I.Search width="17" height="17" style={{ opacity: .55 }} />
              <span className="ph">ما الذي تبحث عنه؟</span>
            </div>
          </div>
        </div>

        {/* ---------- category navbar (desktop) ---------- */}
        <nav className="navbar hide-mob" onMouseLeave={() => setMega(null)} aria-label="أقسام المتجر">
          <div className="container" style={{ position: 'relative' }}>
            <div className="navbar-inner slim">
              <Link to="/categories" className="nav-link nav-all">
                <span className="burger"><i /><i /><i /></span> كل الأقسام
              </Link>
              {DEPARTMENTS.slice(0, 9).map((d) => (
                <div key={d.slug} className="nav-item" onMouseEnter={() => { setMega(d.slug); setActiveDept(d.slug) }}>
                  <Link to={'/c/' + d.slug} className="nav-link">
                    <span className="nv-ico">{d.emoji}</span> {d.name}
                  </Link>
                </div>
              ))}
              <Link to="/offers" className="nav-link" style={{ color: 'var(--red)', fontWeight: 800 }}>
                <I.Fire width="15" height="15" /> العروض
              </Link>
              <Link to="/new" className="nav-link">وصل حديثاً</Link>
            </div>

            {mega && (
              <div className="mega" onMouseEnter={() => setMega(mega)}>
                <div className="mega-rail">
                  {DEPARTMENTS.map((d) => (
                    <button
                      key={d.slug}
                      className={'mega-rail-item' + (d.slug === activeDept ? ' active' : '')}
                      onMouseEnter={() => setActiveDept(d.slug)}
                      onClick={() => navigate('/c/' + d.slug)}
                    >
                      <span>{d.emoji}</span> {d.name}
                      <I.ChevronLeft width="13" height="13" className="mr-arrow" />
                    </button>
                  ))}
                </div>
                <div className="mega-body">
                  <div className="row between mb-2">
                    <strong style={{ fontSize: 16 }}>{activeDeptObj.name}</strong>
                    <Link to={'/c/' + activeDeptObj.slug} className="see-all">عرض كل القسم <I.ChevronLeft width="13" height="13" /></Link>
                  </div>
                  <div className="mega-cols">
                    {activeDeptObj.subs.map((s) => (
                      <div className="mega-group" key={s.slug}>
                        <h5>
                          <Link to={`/c/${activeDeptObj.slug}/${s.slug}`}>{s.name}</Link>
                        </h5>
                        <ul>
                          {s.children.map((c) => (
                            <li key={c}>
                              <Link to={`/c/${activeDeptObj.slug}/${s.slug}/${encodeURIComponent(c)}`}>{c}</Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* ---------- mobile drawer ---------- */}
      {drawer && (
        <>
          <div className="scrim" onClick={() => setDrawer(false)} />
          <aside className="drawer" role="dialog" aria-label="قائمة الأقسام">
            <div className="drawer-head">
              <strong>كل الأقسام</strong>
              <button className="m-ico-btn" onClick={() => setDrawer(false)} aria-label="إغلاق">
                <I.Close width="20" height="20" />
              </button>
            </div>
            <div className="drawer-body">
              {DEPARTMENTS.map((d) => (
                <DrawerCat key={d.slug} dept={d} onNavigate={() => setDrawer(false)} />
              ))}
            </div>
            <div className="drawer-foot">
              <Link to="/me" className="btn btn-ghost" onClick={() => setDrawer(false)}>أنا · حسابي وطلباتي</Link>
              <Link to="/join" className="btn btn-dark" onClick={() => setDrawer(false)}>انضم كتاجر</Link>
              <Link to="/offers" className="btn btn-red" onClick={() => setDrawer(false)}>عروض اليوم</Link>
            </div>
          </aside>
        </>
      )}
    </>
  )
}

function DrawerCat({ dept, onNavigate }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={'dcat' + (open ? ' open' : '')}>
      <button className="dcat-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>{dept.emoji}</span> {dept.name}
        <I.ChevronDown width="15" height="15" className="dchev" />
      </button>
      <div className="dcat-sub">
        <Link to={'/c/' + dept.slug} onClick={onNavigate} style={{ fontWeight: 700 }}>عرض كل {dept.name}</Link>
        {dept.subs.map((s) => (
          <div key={s.slug}>
            <Link to={`/c/${dept.slug}/${s.slug}`} onClick={onNavigate} style={{ fontWeight: 600 }}>{s.name}</Link>
            <div className="subsub">
              {s.children.slice(0, 5).map((c) => (
                <Link key={c} to={`/c/${dept.slug}/${s.slug}/${encodeURIComponent(c)}`} onClick={onNavigate}>{c}</Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Bottom navigation (mobile only)                                     */
/* ------------------------------------------------------------------ */
export function BottomNav() {
  const { path } = useRouter()
  const { cartCount } = useStore()
  const items = [
    { to: '/', label: 'الرئيسية', ico: I.Home, match: (p) => p === '/' },
    { to: '/categories', label: 'الأقسام', ico: I.Grid, match: (p) => p.startsWith('/c') || p === '/categories' },
    { to: '/offers', label: 'العروض', ico: I.Fire, match: (p) => p === '/offers', center: true },
    { to: '/cart', label: 'السلة', ico: I.Cart, match: (p) => p === '/cart', badge: cartCount },
    { to: '/me', label: 'أنا', ico: I.User, match: (p) => p.startsWith('/me') || p.startsWith('/join') || p.startsWith('/merchant') || p.startsWith('/admin') }
  ]
  return (
    <nav className="bottom-nav hide-desk-imp" aria-label="التنقل السفلي">
      {items.map((it) => {
        const Icon = it.ico
        const active = it.match(path)
        return (
          <Link key={it.to} to={it.to} className={'bn-item' + (it.center ? ' bn-center' : '') + (active ? ' active' : '')}>
            {it.badge > 0 && <span className="bn-badge">{it.badge}</span>}
            <Icon width="22" height="22" className="bn-ico" filled={it.label === 'المفضلة' ? false : undefined} />
            <span>{it.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */
export function Footer() {
  useCatalog()
  const cols = [
    { h: 'تسوق معنا', links: [['الأقسام كلها', '/categories'], ['عروض اليوم', '/offers'], ['الأكثر مبيعاً', '/best-sellers'], ['وصل حديثاً', '/new'], ['مقترح لك', '/recommended']] },
    { h: 'خدمة العملاء', links: [['حسابي', '/account'], ['طلباتي', '/account/orders'], ['المفضلة', '/wishlist'], ['سلة التسوق', '/cart'], ['إتمام الطلب', '/checkout']] },
    { h: 'أقسام سريعة', links: DEPARTMENTS.slice(0, 5).map((d) => [d.name, '/c/' + d.slug]) },
    { h: 'الشركة', links: [['من نحن', '/categories'], ['الوظائف', '/categories'], ['سياسة الاسترجاع', '/categories'], ['سياسة الخصوصية', '/categories'], ['الشروط والأحكام', '/categories']] }
  ]
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="foot-col foot-brand">
            <div className="logo"><span className="logo-mark">س</span> سوقنا</div>
            <p>سوقنا مساحة تسوق تجريبية موجهة للمتسوقين في اليمن، مع تجربة عربية واضحة ومنتجات متنوعة.</p>
            <div className="foot-social">
              <a href="#/" aria-label="X">𝕏</a>
              <a href="#/" aria-label="Instagram">◎</a>
              <a href="#/" aria-label="TikTok">♪</a>
              <a href="#/" aria-label="YouTube">▶</a>
            </div>
          </div>
          {cols.map((c) => (
            <div className="foot-col" key={c.h}>
              <h6>{c.h}</h6>
              <ul>
                {c.links.map(([label, to]) => (
                  <li key={label + to}><Link to={to}>{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="foot-bottom">
          <span>© 2026 سوقنا. جميع الحقوق محفوظة — اليمن.</span>
          <div className="pay-badges">
            {['الدفع عند الاستلام (تجريبي)', 'خيارات الدفع الإلكتروني قيد التفعيل'].map((b) => (
              <span className="pay-badge" key={b}>{b}</span>
            ))}
          </div>
        </div>
        <p className="foot-note">
          الأسعار والتقييمات ومواعيد التوصيل بيانات تجريبية تحتاج مراجعة محلية قبل البيع. لا تُحصّل هذه النسخة أي مدفوعات ولا ترسل الطلبات إلى متجر فعلي.
        </p>
      </div>
    </footer>
  )
}

/* ------------------------------------------------------------------ */
/* Breadcrumbs                                                         */
/* ------------------------------------------------------------------ */
export function Crumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="مسار التنقل">
      <Link to="/">الرئيسية</Link>
      {items.map((it, i) => (
        <React.Fragment key={i}>
          <span className="sep">/</span>
          {it.to && i < items.length - 1 ? <Link to={it.to}>{it.label}</Link> : <b>{it.label}</b>}
        </React.Fragment>
      ))}
    </nav>
  )
}
