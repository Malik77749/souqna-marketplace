import React, { useEffect, useState } from 'react'
import { Link, formatAmount, useStore, useRouter } from '../lib/core.jsx'
import { productById, PRODUCTS } from '../data/catalog.js'
import { ProductCard, Art } from '../components/Product.jsx'
import { Crumbs } from '../components/Layout.jsx'
import * as I from '../components/Icons.jsx'
import { useAuth } from '../lib/auth.jsx'
import { getProduct, placeOrder as dbPlaceOrder } from '../lib/db.js'
import { useCatalog } from '../data/CatalogProvider.jsx'
import { primaryProductImage } from '../lib/productImages.js'

const COUPONS = {
  SOUQ10: { type: 'pct', value: 10, min: 0, label: 'خصم 10%' },
  YEMEN20: { type: 'amt', value: 80, min: 500, label: 'خصم 80 ر.ي' },
  FREESHIP: { type: 'ship', value: 15, min: 0, label: 'توصيل مجاني' }
}

function normalizeCartProduct(product) {
  if (!product) return null
  return {
    tone: 'slate', emoji: '🛍️', rating: 4.5, reviews: 0, sold: 0, colors: null,
    size: (product.sizes || [])[0] || null,
    dept: product.dept || product.categoryId || '',
    sub: product.sub || product.subCategoryId || '',
    ...product,
    imageUrl: primaryProductImage(product),
    price: Number(product.price) || 0,
    oldPrice: Number(product.oldPrice ?? product.compareAtPrice ?? product.price) || 0,
    stock: Number(product.stock) || 0
  }
}

export function useTotals() {
  const catalogRevision = useCatalog()
  const { cart, coupon } = useStore()
  const [resolvedProducts, setResolvedProducts] = useState({})
  const cartKey = cart.map((line) => line.id).join('|')

  useEffect(() => {
    const missingIds = [...new Set(cart.map((line) => line.id))]
      .filter((id) => !productById(id) && !Object.prototype.hasOwnProperty.call(resolvedProducts, id))
    if (!missingIds.length) return undefined
    let cancelled = false
    Promise.all(missingIds.map(async (id) => {
      try { return [id, normalizeCartProduct(await getProduct(id))] }
      catch { return [id, null] }
    })).then((entries) => {
      if (!cancelled) setResolvedProducts((current) => ({ ...current, ...Object.fromEntries(entries) }))
    })
    return () => { cancelled = true }
  }, [cartKey, catalogRevision, resolvedProducts])

  const hasResolved = (id) => Object.prototype.hasOwnProperty.call(resolvedProducts, id)
  const lines = cart.map((line) => ({ ...line, product: productById(line.id) || resolvedProducts[line.id] }))
    .filter((line) => line.product)
  const unresolved = cart.filter((line) => !productById(line.id) && !hasResolved(line.id))
  const unavailable = cart.filter((line) => !productById(line.id) && hasResolved(line.id) && !resolvedProducts[line.id])
  const subtotal = lines.reduce((n, l) => n + l.product.price * l.qty, 0)
  const savings = lines.reduce((n, l) => n + Math.max(0, (l.product.oldPrice || l.product.price) - l.product.price) * l.qty, 0)
  const express = lines.some((l) => l.product.express)
  let shipping = subtotal === 0 || subtotal >= 200 ? 0 : 15
  if (express && subtotal > 0 && subtotal < 200) shipping = 15
  let discount = 0
  if (coupon && COUPONS[coupon]) {
    const c = COUPONS[coupon]
    if (subtotal >= c.min) {
      if (c.type === 'pct') discount = Math.round(subtotal * (c.value / 100))
      if (c.type === 'amt') discount = c.value
      if (c.type === 'ship') shipping = 0
    }
  }
  const total = Math.max(0, subtotal - discount + shipping)
  return { lines, unresolved, unavailable, subtotal, savings, shipping, discount, total, count: lines.reduce((n, l) => n + l.qty, 0) }
}

/* ------------------------------------------------------------------ */
/* Cart                                                                */
/* ------------------------------------------------------------------ */
export function Cart() {
  const { setQty, removeLine, coupon, setCoupon, toast, cart } = useStore()
  const { lines, unresolved, unavailable, subtotal, savings, shipping, discount, total, count } = useTotals()
  const [code, setCode] = useState('')

  const apply = () => {
    const key = code.trim().toUpperCase()
    if (!COUPONS[key]) { toast('كود الخصم غير صحيح', '⚠️'); return }
    if (key === 'YEMEN20' && subtotal < 500) { toast('الكود يتطلب حداً أدنى 500 ر.ي', '⚠️'); return }
    setCoupon(key)
    toast(`تم تطبيق ${COUPONS[key].label}`, '✓')
  }

  if (lines.length === 0 && cart.length > 0) {
    const loading = unresolved.length > 0
    return (
      <div className="page-pad"><div className="container">
        <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'سلة التسوق' }]} />
        <div className="empty mt-3">
          <div className="e-ico">{loading ? '⏳' : '⚠️'}</div>
          <h3>{loading ? 'جارٍ استعادة منتجات السلة' : 'تعذّر استعادة منتج من السلة'}</h3>
          <p>{loading ? 'نحمّل تفاصيل المنتجات المحفوظة؛ لن تُحذف السلة.' : 'لم نتمكن من تحميل تفاصيل المنتج من المتجر. لم يُرسل أي طلب.'}</p>
          {unavailable.map((line) => <div key={line.sig} className="small mt-1">معرّف المنتج: {line.id}</div>)}
          <button className="btn btn-ghost mt-2" onClick={() => cart.forEach((line) => removeLine(line.sig))}>إزالة العناصر غير المتاحة</button>
        </div>
      </div></div>
    )
  }

  if (lines.length === 0) {
    return (
      <div className="page-pad">
        <div className="container">
          <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'سلة التسوق' }]} />
          <div className="empty mt-3">
            <div className="e-ico">🛒</div>
            <h3>سلتك فارغة</h3>
            <p>أضف منتجات لتظهر هنا — سلتك محفوظة حتى بعد إغلاق المتصفح.</p>
            <div className="row" style={{ justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Link to="/" className="btn btn-primary">ابدأ التسوق</Link>
              <Link to="/offers" className="btn btn-ghost">تصفح العروض</Link>
            </div>
          </div>
          <div className="mt-4">
            <h2 className="section-title mb-2">الأكثر مبيعاً الآن</h2>
            <div className="grid-products">
              {[...PRODUCTS].sort((a, b) => b.sold - a.sold).slice(0, 6).map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-pad">
      <div className="container">
        <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'سلة التسوق' }]} />
        <h1 style={{ fontSize: 22, margin: '10px 0 14px' }}>سلة التسوق <span className="muted" style={{ fontSize: 14, fontWeight: 500 }}>({count} منتج)</span></h1>

        {(unresolved.length > 0 || unavailable.length > 0) && <div className="panel pad mb-2" role="alert">بعض المنتجات لا تزال قيد التحميل أو تعذّر استعادتها؛ لن تتمكن من إتمام الطلب قبل حل ذلك.</div>}

        <div className="cart-layout">
          <div className="panel pad">
            {lines.map((l) => (
              <div className="cart-item" key={l.sig}>
                <Link to={'/p/' + l.id} className="ci-img" style={{ position: 'relative', display: 'block' }}>
                  <Art emoji={l.product.emoji} tone={l.product.tone} />
                  {l.product.imageUrl && <img src={l.product.imageUrl} alt={l.product.title} loading="lazy" style={{ position: 'absolute', inset: 0 }} onError={(event) => { event.currentTarget.style.display = 'none' }} />}
                </Link>
                <div>
                  <Link to={'/p/' + l.id} className="ci-title">{l.product.title}</Link>
                  <div className="ci-meta">
                    {l.product.brand}
                    {l.color && <> · اللون: <span className="swatch" style={{ display: 'inline-block', background: l.color, verticalAlign: 'middle' }} /></>}
                    {l.size && <> · {l.size}</>}
                  </div>
                  <div className="ci-meta">
                    {l.product.express ? <><b style={{ color: 'var(--blue)' }}>إكسبرس</b> · يوصلك خلال ساعات</> : 'توصيل 2-4 أيام عمل'}
                    {l.product.stock <= 8 && <span style={{ color: 'var(--red)', fontWeight: 700 }}> · باقي {l.product.stock}</span>}
                  </div>
                  <div className="ci-row">
                    <div className="qty">
                      <button onClick={() => setQty(l.sig, l.qty - 1)} aria-label="إنقاص">−</button>
                      <span>{l.qty}</span>
                      <button onClick={() => setQty(l.sig, Math.min(l.product.stock || 10, l.qty + 1))} aria-label="زيادة">+</button>
                    </div>
                    <span className="ci-price">{formatAmount(l.product.price * l.qty)} ر.ي</span>
                    <button className="ci-remove" onClick={() => removeLine(l.sig)}>إزالة</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="summary">
            <h3 style={{ fontSize: 15, marginBottom: 10 }}>ملخص الطلب</h3>
            <div className="sum-line"><span>المجموع الفرعي ({count} منتج)</span><span>{formatAmount(subtotal)} ر.ي</span></div>
            {savings > 0 && <div className="sum-line" style={{ color: 'var(--green)' }}><span>وفّرت</span><span>−{formatAmount(savings)} ر.ي</span></div>}
            <div className="sum-line"><span>التوصيل</span><span className={shipping === 0 ? 'free' : ''}>{shipping === 0 ? 'مجاني' : formatAmount(shipping) + ' ر.ي'}</span></div>
            {discount > 0 && <div className="sum-line" style={{ color: 'var(--red)' }}><span>خصم الكود ({coupon})</span><span>−{formatAmount(discount)} ر.ي</span></div>}

            <div className="coupon-row">
              <input placeholder="كود الخصم (SOUQ10)" value={code} onChange={(e) => setCode(e.target.value)} aria-label="كود الخصم" />
              <button onClick={apply}>تطبيق</button>
            </div>
            {coupon && <div className="coupon-ok">✓ تم تطبيق {COUPONS[coupon]?.label}</div>}
            {!coupon && <div className="xs muted">أكواد متاحة: SOUQ10 · YEMEN20 · FREESHIP</div>}

            <div className="sum-line total"><span>الإجمالي</span><span>{formatAmount(total)} ر.ي</span></div>
            <Link to="/checkout" className="btn btn-primary btn-block mt-2">إتمام الطلب</Link>
            <Link to="/" className="btn btn-ghost btn-block mt-1">متابعة التسوق</Link>
            <div className="row mt-2" style={{ gap: 10, justifyContent: 'center', opacity: .8 }}>
              <I.Shield width="15" height="15" /> <span className="xs">لا تُحصّل هذه النسخة أي مبالغ</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Wishlist                                                            */
/* ------------------------------------------------------------------ */
export function Wishlist() {
  useCatalog()
  const { wishlist, addToCart, toggleWish } = useStore()
  const items = wishlist.map(productById).filter(Boolean)
  return (
    <div className="page-pad">
      <div className="container">
        <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'المفضلة' }]} />
        <h1 style={{ fontSize: 22, margin: '10px 0 14px' }}>المفضلة <span className="muted" style={{ fontSize: 14, fontWeight: 500 }}>({items.length})</span></h1>
        {items.length === 0 ? (
          <div className="empty">
            <div className="e-ico">💛</div>
            <h3>قائمة المفضلة فارغة</h3>
            <p>اضغط على أيقونة القلب في أي منتج لحفظه هنا والرجوع إليه لاحقاً.</p>
            <Link to="/" className="btn btn-primary">تصفح المنتجات</Link>
          </div>
        ) : (
          <>
            <div className="row wrap mb-2" style={{ gap: 8 }}>
              <button
                className="btn btn-dark"
                onClick={() => items.forEach((p) => addToCart(p))}
              >
                <I.Cart width="17" height="17" /> أضف الكل إلى السلة
              </button>
              <span className="small muted">{items.length} منتج محفوظ</span>
            </div>
            <div className="grid-products">
              {items.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Checkout                                                            */
/* ------------------------------------------------------------------ */
export function Checkout() {
  const { address, setAddress, placeOrder, toast } = useStore()
  const { user, profile } = useAuth()
  const { navigate } = useRouter()
  const { lines, unresolved, unavailable, subtotal, shipping, discount, total, count } = useTotals()
  const [step, setStep] = useState(1)
  const [pay, setPay] = useState('cod')
  const [form, setForm] = useState({ name: address.name || '', phone: address.phone || '', city: address.city || 'صنعاء', district: address.district || '', street: address.street || '', notes: '' })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  if (unresolved.length > 0 || unavailable.length > 0) {
    return <div className="container page-pad"><div className="empty mt-4"><div className="e-ico">⚠️</div><h3>تعذّر تحميل جميع منتجات السلة</h3><p>ارجع إلى السلة وانتظر استعادة تفاصيل المنتجات. لم يتم إنشاء طلب ولم تُفرغ السلة.</p><Link to="/cart" className="btn btn-primary">العودة إلى السلة</Link></div></div>
  }

  if (lines.length === 0) {
    return (
      <div className="container page-pad">
        <div className="empty mt-4">
          <div className="e-ico">🧾</div>
          <h3>لا يوجد ما يمكن إتمام شرائه</h3>
          <p>أضف منتجات إلى السلة أولاً.</p>
          <Link to="/" className="btn btn-primary">تسوق الآن</Link>
        </div>
      </div>
    )
  }

  const validate = () => {
    if (!form.name.trim() || form.phone.trim().length < 9 || !form.street.trim()) {
      toast('يرجى إكمال الاسم والجوال والعنوان', '⚠️')
      return false
    }
    return true
  }

  const confirm = async () => {
    if (!validate()) return
    if (!user) { toast('سجّل الدخول أولاً لإتمام الطلب', '🔐'); navigate('/me'); return }
    if (lines.some((line) => !line.product.ownerId || !line.product.storeId)) {
      toast('تعذّر إتمام الطلب: بعض منتجات الكتالوج القديم غير مرتبطة بمتجر بعد. لم يتم إرسال الطلب أو إفراغ السلة.', '⚠️')
      return
    }
    setAddress(form)
    try {
      const storeIds = [...new Set(lines.map((l) => l.product.storeId).filter(Boolean))]
      const items = lines.map((l) => ({ id: l.id, qty: l.qty, price: l.product.price, title: l.product.title, imageUrl: primaryProductImage(l.product), emoji: l.product.emoji, tone: l.product.tone, color: l.color, size: l.size, storeId: l.product.storeId || null, storeName: l.product.storeName || null, merchantId: l.product.ownerId || null }))
      const orderId = await dbPlaceOrder({
        uid: user.uid, buyerName: form.name, buyerEmail: user.email || '', buyerPhone: form.phone,
        items, storeIds, subtotal, shipping, total, address: form, payment: pay
      })
      const order = placeOrder({ id: orderId, items, total, shipping, address: form, payment: pay })
      navigate('/order-success/' + order.id)
    } catch (e) { toast('تعذّر إرسال الطلب؛ لم يتم إفراغ السلة: ' + (e?.code || e?.message || ''), '⚠️') }
  }

  return (
    <div className="page-pad">
      <div className="container">
        <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'السلة', to: '/cart' }, { label: 'إتمام الطلب' }]} />
        <h1 style={{ fontSize: 22, margin: '10px 0 12px' }}>إتمام الطلب</h1>

        <div className="steps">
          <span className={'step-dot' + (step === 1 ? ' on' : step > 1 ? ' done' : '')}>{step > 1 ? '✓' : '1'} العنوان</span>
          <span className={'step-dot' + (step === 2 ? ' on' : step > 2 ? ' done' : '')}>{step > 2 ? '✓' : '2'} الدفع</span>
          <span className={'step-dot' + (step === 3 ? ' on' : '')}>3 المراجعة</span>
        </div>

        <div className="cart-layout">
          <div>
            {step === 1 && (
              <div className="form-card">
                <h3 style={{ fontSize: 15, marginBottom: 12 }}>عنوان التوصيل</h3>
                <div className="form-row two">
                  <div className="field"><label>الاسم الكامل</label><input value={form.name} onChange={set('name')} placeholder="محمد سعيد" /></div>
                  <div className="field"><label>رقم الجوال</label><input value={form.phone} onChange={set('phone')} placeholder="771234567" inputMode="tel" /></div>
                </div>
                <div className="form-row two">
                  <div className="field">
                    <label>المدينة</label>
                    <select value={form.city} onChange={set('city')}>
                      {['صنعاء', 'عدن', 'تعز', 'الحديدة', 'إب', 'المكلا', 'ذمار', 'سيئون', 'مأرب', 'شبوة'].map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="field"><label>الحي</label><input value={form.district} onChange={set('district')} placeholder="الحي أو المنطقة" /></div>
                </div>
                <div className="form-row"><div className="field"><label>العنوان التفصيلي</label><input value={form.street} onChange={set('street')} placeholder="اسم الشارع، رقم المبنى، الشقة" /></div></div>
                <div className="form-row"><div className="field"><label>ملاحظات للمندوب (اختياري)</label><textarea value={form.notes} onChange={set('notes')} placeholder="اتصل عند الوصول" /></div></div>
                <button className="btn btn-primary" onClick={() => { if (validate()) setStep(2) }}>متابعة إلى الدفع</button>
              </div>
            )}

            {step === 2 && (
              <div className="form-card">
                <h3 style={{ fontSize: 15, marginBottom: 12 }}>طريقة الدفع</h3>
                <p className="small muted">هذه محاكاة للطلب فقط؛ لا تُدخل بيانات بطاقة ولن يتم خصم أي مبلغ.</p>
                {[
                  ['cod', 'الدفع عند الاستلام (تجريبي)', '💵']
                ].map(([k, label, ico]) => (
                  <label className={'pay-opt' + (pay === k ? ' on' : '')} key={k}>
                    <input type="radio" name="pay" checked={pay === k} onChange={() => setPay(k)} />
                    <span style={{ fontSize: 18 }}>{ico}</span> {label}
                  </label>
                  ))}
                <div className="row mt-2" style={{ gap: 8 }}>
                  <button className="btn btn-ghost" onClick={() => setStep(1)}>رجوع</button>
                  <button className="btn btn-primary grow" onClick={() => setStep(3)}>مراجعة الطلب</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="form-card">
                <h3 style={{ fontSize: 15, marginBottom: 12 }}>مراجعة الطلب</h3>
                <div className="seller-box mb-2">
                  <b>التوصيل إلى</b>
                  <span className="small">{form.name} · {form.phone}</span>
                  <span className="small muted">{form.city}{form.district ? ' · ' + form.district : ''}{form.street ? ' · ' + form.street : ''}</span>
                </div>
                <div className="seller-box mb-2">
                  <b>طريقة الدفع</b>
                  <span className="small">{({ cod: 'الدفع عند الاستلام (تجريبي)' })[pay]}</span>
                </div>
                {lines.map((l) => (
                  <div className="row" key={l.sig} style={{ gap: 10, padding: '8px 0', borderBottom: '1px solid var(--line-2)' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden', flex: 'none', position: 'relative' }}><Art emoji={l.product.emoji} tone={l.product.tone} />{l.product.imageUrl && <img src={l.product.imageUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
                    <span className="small grow" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.product.title}</span>
                    <span className="small bold">×{l.qty}</span>
                    <span className="small bold">{formatAmount(l.product.price * l.qty)}</span>
                  </div>
                ))}
                <div className="row mt-2" style={{ gap: 8 }}>
                  <button className="btn btn-ghost" onClick={() => setStep(2)}>رجوع</button>
                  <button className="btn btn-primary grow" onClick={confirm}>تأكيد الطلب — {formatAmount(total)} ر.ي</button>
                </div>
              </div>
            )}
          </div>

          <aside className="summary">
            <h3 style={{ fontSize: 15, marginBottom: 10 }}>ملخص ({count})</h3>
            <div className="sum-line"><span>المجموع الفرعي</span><span>{formatAmount(subtotal)} ر.ي</span></div>
            <div className="sum-line"><span>التوصيل</span><span className={shipping === 0 ? 'free' : ''}>{shipping === 0 ? 'مجاني' : formatAmount(shipping) + ' ر.ي'}</span></div>
            {discount > 0 && <div className="sum-line" style={{ color: 'var(--red)' }}><span>خصم</span><span>−{formatAmount(discount)}</span></div>}
            <div className="sum-line total"><span>الإجمالي</span><span>{formatAmount(total)} ر.ي</span></div>
            <p className="xs muted mt-2">بتأكيدك للطلب أنت توافق على الشروط والأحكام وسياسة الإرجاع.</p>
          </aside>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Order success                                                       */
/* ------------------------------------------------------------------ */
export function OrderSuccess({ id }) {
  const { orders } = useStore()
  const order = orders.find((o) => o.id === id) || orders[0]
  return (
    <div className="container page-pad">
      <div className="success-wrap">
        <div className="success-ring">✓</div>
        <h1 style={{ fontSize: 24 }}>تم استلام طلبك بنجاح!</h1>
        <p className="muted mt-1">تم حفظ الطلب في سوقنا. يمكنك متابعة حالته من صفحة طلباتك.</p>

        {order && (
          <div className="form-card mt-3" style={{ textAlign: 'right' }}>
            <div className="row between wrap">
              <div><span className="xs muted">رقم الطلب</span><div className="bold">{order.id}</div></div>
              <div><span className="xs muted">الإجمالي</span><div className="bold">{formatAmount(order.total)} ر.ي</div></div>
              <div><span className="xs muted">الحالة</span><div className="pill-note">{order.status}</div></div>
            </div>
            <div className="divider" />
            <div className="small muted">التوصيل إلى: {order.address?.city} — {order.address?.district} {order.address?.street}</div>
            <div className="order-thumbs">
              {order.items.map((it) => (
                  <div key={it.id} style={{ width: 54, height: 54, borderRadius: 8, overflow: 'hidden', position: 'relative' }}>
                    <Art emoji={it.emoji} tone={it.tone} />
                    {it.imageUrl && <img src={it.imageUrl} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="row mt-3" style={{ gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/account/orders" className="btn btn-primary">تتبع الطلبات</Link>
          <Link to="/" className="btn btn-ghost">متابعة التسوق</Link>
        </div>
      </div>
    </div>
  )
}
