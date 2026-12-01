import React from 'react'
import { Link } from '../lib/core.jsx'
import { useAuth } from '../lib/auth.jsx'

/* Gate used by pages that require a signed-in user (or a merchant/admin role). */
export default function AuthGate({ title = 'سجّل الدخول للمتابعة', note = 'هذه الصفحة تحتاج حساباً في سوقنا.', need }) {
  const { user, loading, isAdmin, isMerchant } = useAuth()
  if (loading) return <div className="container page-pad"><div className="skeleton skeleton-card" style={{ height: 160 }} /></div>
  if (!user) {
    return (
      <div className="container page-pad" style={{ maxWidth: 640 }}>
        <div className="empty">
          <div className="e-ico">🔐</div>
          <h3>{title}</h3>
          <p>{note}</p>
          <Link to="/me" className="btn btn-primary">تسجيل الدخول</Link>
        </div>
      </div>
    )
  }
  if (need === 'merchant' && !isMerchant) {
    return (
      <div className="container page-pad" style={{ maxWidth: 640 }}>
        <div className="empty">
          <div className="e-ico">🏪</div>
          <h3>هذه الصفحة للتجار فقط</h3>
          <p>قدّم طلب انضمام كتاجر لتحصل على لوحة تحكم متجرك.</p>
          <Link to="/join" className="btn btn-primary">انضم كتاجر</Link>
        </div>
      </div>
    )
  }
  if (need === 'admin' && !isAdmin) {
    return (
      <div className="container page-pad" style={{ maxWidth: 640 }}>
        <div className="empty">
          <div className="e-ico">🛡️</div>
          <h3>صلاحية إدارية مطلوبة</h3>
          <p>حسابك الحالي ({user.email}) لا يملك دور «مدير» في وثيقة roles.</p>
          <Link to="/" className="btn btn-primary">العودة للرئيسية</Link>
        </div>
      </div>
    )
  }
  return null
}
