import React, { useState } from 'react'
import { Link, formatAmount, useStore } from '../lib/core.jsx'
import { Art } from '../components/Product.jsx'
import { Crumbs } from '../components/Layout.jsx'
import * as I from '../components/Icons.jsx'

export function Account({ tab }) {
  const { orders, wishlist, address, user, setAddress, toast } = useStore()
  const active = tab || 'profile'
  const [profile, setProfile] = useState(() => ({ name: address.name || '', phone: address.phone || '', city: address.city || 'صنعاء' }))
  const updateProfile = (key) => (event) => setProfile((current) => ({ ...current, [key]: event.target.value }))
  const saveProfile = () => {
    setAddress({ ...address, ...profile })
    toast('تم حفظ بياناتك على هذا الجهاز في النسخة التجريبية.')
  }

  const nav = [
    ['profile', 'بياناتي', I.User, '/account'],
    ['orders', 'طلباتي', I.Orders, '/account/orders'],
    ['address', 'عناويني', I.Pin, '/account'],
    ['wishlist', 'المفضلة', I.Heart, '/wishlist']
  ]

  return (
    <div className="page-pad">
      <div className="container">
        <Crumbs items={[{ label: 'الرئيسية', to: '/' }, { label: 'حسابي' }]} />

        <div className="form-card mt-2" style={{ background: 'linear-gradient(120deg,#101018,#2b2b3d)', color: '#fff', boxShadow: 'var(--shadow-2)' }}>
          <div className="row" style={{ gap: 14 }}>
            <div style={{ width: 54, height: 54, borderRadius: '50%', background: 'var(--yellow)', color: '#101018', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 22 }}>م</div>
            <div className="grow">
              <strong style={{ fontSize: 17 }}>{user.name === 'زائر' ? 'مرحباً بك في سوقنا' : user.name}</strong>
              <div className="xs" style={{ opacity: .75 }}>{address.city} · {orders.length} طلب · {wishlist.length} مفضلة</div>
            </div>
          </div>
        </div>

        <div className="acct-grid mt-3">
          <nav className="acct-nav">
            {nav.map(([k, label, Ico, to]) => (
              <Link key={k} to={to} className={active === k ? 'on' : ''}>
                <Ico width="17" height="17" /> {label}
              </Link>
            ))}
            <Link to="/"><I.Logout width="17" height="17" /> تسجيل الخروج</Link>
          </nav>

          <div>
            {active === 'orders' ? (
              <>
                <h2 style={{ fontSize: 18, marginBottom: 10 }}>طلباتي</h2>
                {orders.length === 0 ? (
                  <div className="empty">
                    <div className="e-ico">📦</div>
                    <h3>لا توجد طلبات بعد</h3>
                    <p>عند إتمام أول طلب ستجده هنا مع إمكانية التتبع.</p>
                    <Link to="/" className="btn btn-primary">ابدأ التسوق</Link>
                  </div>
                ) : (
                  orders.map((o) => (
                    <div className="order-card" key={o.id}>
                      <div className="order-head">
                        <div><span className="xs muted">رقم الطلب</span><div className="bold">{o.id}</div></div>
                        <div><span className="xs muted">التاريخ</span><div>{new Date(o.date).toLocaleDateString('ar-YE')}</div></div>
                        <div><span className="xs muted">الإجمالي</span><div className="bold">{formatAmount(o.total)} ر.ي</div></div>
                        <span className="order-status">{o.status}</span>
                      </div>
                      <div className="order-thumbs">
                        {o.items.map((it) => (
                          <Link key={it.id} to={'/p/' + it.id} style={{ width: 54, height: 54, borderRadius: 8, overflow: 'hidden' }}>
                            <Art emoji={it.emoji} tone={it.tone} />
                          </Link>
                        ))}
                      </div>
                      <div className="row between wrap">
                        <span className="xs muted">{o.items.length} منتج · {o.payment === 'cod' ? 'الدفع عند الاستلام (تجريبي)' : 'طريقة دفع تجريبية'}</span>
                        <div className="row" style={{ gap: 6 }}>
                          <span className="pill-note xs">🚚 في الطريق</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </>
            ) : active === 'address' ? (
              <>
                <h2 style={{ fontSize: 18, marginBottom: 10 }}>عناويني</h2>
                <div className="form-card">
                  <div className="seller-box">
                    <b>{address.name || 'العنوان الافتراضي'}</b>
                    <span className="small">{address.city}{address.district ? ' · ' + address.district : ''}</span>
                    <span className="small muted">{address.street || 'لم يتم إدخال شارع بعد'}</span>
                  </div>
                  <Link to="/checkout" className="btn btn-ghost mt-2">تعديل العنوان عند الشراء</Link>
                </div>
              </>
            ) : (
              <>
                <h2 style={{ fontSize: 18, marginBottom: 10 }}>بياناتي</h2>
                <div className="form-card">
                  <div className="form-row two">
                    <div className="field"><label>الاسم</label><input value={profile.name} onChange={updateProfile('name')} placeholder="اسمك الكامل" /></div>
                    <div className="field"><label>الجوال</label><input value={profile.phone} onChange={updateProfile('phone')} placeholder="771234567" inputMode="tel" /></div>
                  </div>
                  <div className="form-row">
                    <div className="field">
                      <label>المدينة</label>
                      <select value={profile.city} onChange={updateProfile('city')}>
                        {['صنعاء', 'عدن', 'تعز', 'الحديدة', 'إب', 'المكلا', 'ذمار', 'سيئون', 'مأرب', 'شبوة'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <p className="xs muted">تُحفظ البيانات على هذا الجهاز فقط؛ لا ينشئ هذا النموذج حساباً أو ملفاً خادمياً.</p>
                  <button className="btn btn-primary" onClick={saveProfile}>حفظ التغييرات</button>
                </div>
                <div className="form-card mt-2">
                  <h3 style={{ fontSize: 15, marginBottom: 8 }}>ملخص النشاط</h3>
                  <div className="row wrap" style={{ gap: 10 }}>
                    <div className="dept-pill grow"><span>📦</span>{orders.length} طلب</div>
                    <div className="dept-pill grow"><span>💛</span>{wishlist.length} مفضلة</div>
                    <div className="dept-pill grow"><span>⭐</span>0 نقطة ولاء</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
