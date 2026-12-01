import React, { useState } from 'react'
import { Link, sar, useStore, useRouter } from '../lib/core.jsx'
import { productById, PRODUCTS } from '../data/catalog.js'
import { ProductCard, Art } from '../components/Product.jsx'
import { Crumbs } from '../components/Layout.jsx'
import * as I from '../components/Icons.jsx'
import { useAuth } from '../lib/auth.jsx'
import { placeOrder as dbPlaceOrder } from '../lib/db.js'

const COUPONS = {
  SOUQ10: { type: 'pct', value: 10, min: 0, label: 'خصم 10%' },
  ARB20: { type: 'amt', value: 80, min: 500, label: 'خصم 80 ر.س' },
  FREESHIP: { type: 'ship', value: 15, min: 0, label: 'توصيل مجاني' }
}

export function useTotals() {
  const { cart, coupon } = useStore()
  const lines = cart.map((l) => ({ ...l, product: productById(l.id) })).filter((l) => l.product)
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
  const vat = Math.round((subtotal - discount) * 0.15)
  const total = Math.max(0, subtotal - discount + shipping)
  return { lines, subtotal, savings, shipping, discount, vat, total, count: lines.reduce((n, l) => n + l.qty, 0) }
}

/* ------------------------------------------------------------------ */
/* Cart                                                                */
/* ------------------------------------------------------------------ */
export function Cart() {
  const { setQty, removeLine, coupon, setCoupon, toast } = useStore()
  const { lines, subtotal, savings, shipping, discount, total, count } = useTotals()
  const [code, setCode] = useState('')

  const apply = () => {
    const key = code.trim().toUpperCase()
    if (!COUPONS[key]) { toast('كود الخصم غير صحيح', '⚠️'); return }
    if (key === 'ARB20' && subtotal < 500) { toast('الكود يتطلب حد أدنى 500 ر.س', '⚠️'); return }
    setCoupon(key)
    toast(`تم تطبيق ${COUPONS[key].label}`, '✓')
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

        <div className="cart-layout">
          <div className="panel pad">
            {lines.map((l) => (
              <div className="cart-item" key={l.sig}>
                <Link to={'/p/' + l.id} className="ci-img"><Art emoji={l.product.emoji} tone={l.product.tone} /></Link>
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
                    <span className="ci-price">{sar(l.product.price * l.qty)} ر.س</span>
                    <button className="ci-remove" onClick={() => removeLine(l.sig)}>إزالة</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="summary">
            <h3 style={{ fontSize: 15, marginBottom: 10 }}>ملخص الطلب</h3>
            <div className="sum-line"><span>المجموع الفرعي ({count} منتج)</span><span>{sar(subtotal)} ر.س</span></div>
            {savings > 0 && <div className="sum-line" style={{ color: 'var(--green)' }}><span>وفّرت</span><span>−{sar(savings)} ر.س</span></div>}
            <div className="sum-line"><span>التوصيل</span><span className={shipping === 0 ? 'free' : ''}>{shipping === 0 ? 'مجاني' : sar(shipping) + ' ر.س'}</span></div>
            {discount > 0 && <div className="sum-line" style={{ color: 'var(--red)' }}><span>خصم الكود ({coupon})</span><span>−{sar(discount)} ر.س</span></div>}
            <div className="sum-line"><span className="muted xs">ضريبة القيمة المضافة (مشمولة)</span><span className="muted xs">{sar(vat)} ر.س</span></div>

            <div className="coupon-row">
              <input placeholder="كود الخصم (SOUQ10)" value={code} onChange={(e) => setCode(e.target.value)} aria-label="كود الخصم" />
              <button onClick={apply}>تطبيق</button>
            </div>
            {coupon && <div className="coupon-ok">✓ تم تطبيق {COUPONS[coupon]?.label}</div>}
            {!coupon && <div className="xs muted">أكواد متاحة: SOUQ10 · ARB20 · FREESHIP</div>}

            <div className="sum-line total"><span>الإجمالي</span><span>{sar(total)} ر.س</span></div>
            <Link to="/checkout" className="btn btn-primary btn-block mt-2">إتمام الطلب</Link>
            <Link to="/" className="btn btn-ghost btn-block mt-1">متابعة التسوق</Link>
            <div className="row mt-2" style={{ gap: 10, justifyContent: 'center', opacity: .8 }}>
              <I.Shield width="15" height="15" /> <span className="xs">دفع آمن ومشفّر</span>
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
  const { lines, subtotal, shipping, discount, total, count } = useTotals()
  const [step, setStep] = useState(1)
  const [pay, setPay] = useState('mada')
  const [form, setForm] = useState({ name: address.name || '', phone: address.phone || '', city: address.city || 'الرياض', district: address.district || '', street: address.street || '', notes: '' })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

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
    setAddress(form)
    const order = placeOrder({
      items: lines.map((l) => ({ id: l.id, qty: l.qty, price: l.product.price, title: l.product.title, emoji: l.product.emoji, tone: l.product.tone, color: l.color, size: l.size })),
      total,
      shipping,
      address: form,
      payment: pay
    })
    try {
      const storeIds = [...new Set(lines.map((l) => l.product.storeId).filter(Boolean))]
      const merchantIds = [...new Set(lines.map((l) => l.product.ownerId).filter(Boolean))]
      await dbPlaceOrder({
        uid: user.uid, buyerName: form.name, buyerEmail: user.email || '', buyerPhone: form.phone,
        items: lines.map((l) => ({ id: l.id, qty: l.qty, price: l.product.price, title: l.product.title, storeId: l.product.storeId || null, storeName: l.product.storeName || null, merchantId: l.product.ownerId || null })),
        storeIds, merchantIds, subtotal, shipping, total, address: form, payment: pay
      })
    } catch (e) { toast('تعذّر إرسال الطلب لقاعدة البيانات: ' + (e?.code || e?.message || ''), '⚠️') }
    navigate('/order-success/' + order.id)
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
                  <div className="field"><label>الاسم الكامل</label><input value={form.name} onChange={set('name')} placeholder="محمد العتيبي" /></div>
                  <div className="field"><label>رقم الجوال</label><input value={form.phone} onChange={set('phone')} placeholder="05xxxxxxxx" inputMode="tel" /></div>
                </div>
                <div className="form-row two">
                  <div className="field">
                    <label>المدينة</label>
                    <select value={form.city} onChange={set('city')}>
                      {['الرياض', 'جدة', 'الدمام', 'مكة المكرمة', 'المدينة المنورة', 'الخبر', 'أبها', 'تبوك', 'بريدة', 'جيزان'].map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="field"><label>الحي</label><input value={form.district} onChange={set('district')} placeholder="حي النخيل" /></div>
                </div>
                <div className="form-row"><div className="field"><label>العنوان التفصيلي</label><input value={form.street} onChange={set('street')} placeholder="شارع الأمير سلطان، مبنى 12، شقة 3" /></div></div>
                <div className="form-row"><div className="field"><label>ملاحظات للمندوب (اختياري)</label><textarea value={form.notes} onChange={set('notes')} placeholder="اتصل عند الوصول" /></div></div>
                <button className="btn btn-primary" onClick={() => { if (validate()) setStep(2) }}>متابعة إلى الدفع</button>
              </div>
            )}

            {step === 2 && (
              <div className="form-card">
                <h3 style={{ fontSize: 15, marginBottom: 12 }}>طريقة الدفع</h3>
                {[
                  ['mada', 'بطاقة مدى', '🏦'],
                  ['visa', 'فيزا / ماستركارد', '💳'],
                  ['applepay', 'Apple Pay', ''],
                  ['tabby', 'تابي — 4 دفعات بدون فوائد', '🟩'],
                  ['cod', 'الدفع عند الاستلام (+15 ر.س)', '💵']
                ].map(([k, label, ico]) => (
                  <label className={'pay-opt' + (pay === k ? ' on' : '')} key={k}>
                    <input type="radio" name="pay" checked={pay === k} onChange={() => setPay(k)} />
                    <span style={{ fontSize: 18 }}>{ico}</span> {label}
                  </label>
                ))}
                {pay !== 'cod' && (
                  <div className="form-row two mt-2">
                    <div className="field"><label>رقم البطاقة</label><input placeholder="4242 4242 4242 4242" inputMode="numeric" /></div>
                    <div className="field"><label>تاريخ الانتهاء / CVV</label><input placeholder="12/28 · 123" /></div>
                  </div>
                )}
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
                  <span className="small">{({ mada: 'بطاقة مدى', visa: 'فيزا / ماستركارد', applepay: 'Apple Pay', tabby: 'تابي — 4 دفعات', cod: 'الدفع عند الاستلام' })[pay]}</span>
                </div>
                {lines.map((l) => (
                  <div className="row" key={l.sig} style={{ gap: 10, padding: '8px 0', borderBottom: '1px solid var(--line-2)' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden', flex: 'none' }}><Art emoji={l.product.emoji} tone={l.product.tone} /></div>
                    <span className="small grow" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.product.title}</span>
                    <span className="small bold">×{l.qty}</span>
                    <span className="small bold">{sar(l.product.price * l.qty)}</span>
                  </div>
                ))}
                <div className="row mt-2" style={{ gap: 8 }}>
                  <button className="btn btn-ghost" onClick={() => setStep(2)}>رجوع</button>
                  <button className="btn btn-primary grow" onClick={confirm}>تأكيد الطلب — {sar(total)} ر.س</button>
                </div>
              </div>
            )}
          </div>

          <aside className="summary">
            <h3 style={{ fontSize: 15, marginBottom: 10 }}>ملخص ({count})</h3>
            <div className="sum-line"><span>المجموع الفرعي</span><span>{sar(subtotal)} ر.س</span></div>
            <div className="sum-line"><span>التوصيل</span><span className={shipping === 0 ? 'free' : ''}>{shipping === 0 ? 'مجاني' : sar(shipping) + ' ر.س'}</span></div>
            {discount > 0 && <div className="sum-line" style={{ color: 'var(--red)' }}><span>خصم</span><span>−{sar(discount)}</span></div>}
            <div className="sum-line total"><span>الإجمالي</span><span>{sar(total)} ر.س</span></div>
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
        <p className="muted mt-1">شكراً لثقتك بسوقنا — سنبدأ بتجهيز طلبك فوراً.</p>

        {order && (
          <div className="form-card mt-3" style={{ textAlign: 'right' }}>
            <div className="row between wrap">
              <div><span className="xs muted">رقم الطلب</span><div className="bold">{order.id}</div></div>
              <div><span className="xs muted">الإجمالي</span><div className="bold">{sar(order.total)} ر.س</div></div>
              <div><span className="xs muted">الحالة</span><div className="pill-note">{order.status}</div></div>
            </div>
            <div className="divider" />
            <div className="small muted">التوصيل إلى: {order.address?.city} — {order.address?.district} {order.address?.street}</div>
            <div className="order-thumbs">
              {order.items.map((it) => (
                <div key={it.id} style={{ width: 54, height: 54, borderRadius: 8, overflow: 'hidden' }}>
                  <Art emoji={it.emoji} tone={it.tone} />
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
