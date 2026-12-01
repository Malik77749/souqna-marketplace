import React from 'react'
import { RouterProvider, useRouter, Link } from './lib/core.jsx'
import { StoreProvider } from './lib/core.jsx'
import { AuthProvider } from './lib/auth.jsx'
import { Header, Footer, BottomNav } from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import { Listing, CategoriesPage, BrandPage } from './pages/Listing.jsx'
import ProductPage from './pages/Product.jsx'
import { Cart, Wishlist, Checkout, OrderSuccess } from './pages/Cart.jsx'
import Me from './pages/Me.jsx'
import Join from './pages/Join.jsx'
import Merchant from './pages/Merchant.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import StorePage, { StoresPage } from './pages/StorePage.jsx'

function NotFound() {
  return (
    <div className="container page-pad">
      <div className="empty mt-4">
        <div className="e-ico">🧭</div>
        <h3>الصفحة غير موجودة</h3>
        <p>قد يكون الرابط قديماً أو تم نقل الصفحة.</p>
        <Link to="/" className="btn btn-primary">عودة للرئيسية</Link>
      </div>
    </div>
  )
}

class RouteErrorBoundary extends React.Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    console.error('Souqna route render error:', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="container page-pad" role="alert">
        <div className="empty mt-4">
          <div className="e-ico">⚠️</div>
          <h3>تعذر عرض هذه الصفحة</h3>
          <p>أعد تحميل الصفحة، أو ارجع إلى الرئيسية وتابع التصفح.</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>إعادة تحميل</button>
        </div>
      </div>
    )
  }
}

function Routes() {
  const { path, query } = useRouter()
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent)
  const seg = (i) => parts[i]

  if (path === '/' || path === '') return <Home />
  if (path.startsWith('/categories')) return <CategoriesPage />
  if (path.startsWith('/search')) return <Listing mode="search" query={query.q || ''} />
  if (path.startsWith('/offers')) return <Listing mode="offers" />
  if (path.startsWith('/best-sellers')) return <Listing mode="best" />
  if (path.startsWith('/new')) return <Listing mode="new" />
  if (path.startsWith('/recommended')) return <Listing mode="recommended" />
  if (path.startsWith('/wishlist')) return <Wishlist />
  if (path.startsWith('/cart')) return <Cart />
  if (path.startsWith('/checkout')) return <Checkout />
  if (path.startsWith('/order-success')) return <OrderSuccess id={seg(1)} />

  if (path.startsWith('/me')) return <Me />
  if (path.startsWith('/account')) return <Me />   // legacy links → new «أنا» page
  if (path.startsWith('/join')) return <Join />
  if (path.startsWith('/merchant')) return <Merchant />
  if (path.startsWith('/admin')) return <AdminDashboard />
  if (path.startsWith('/stores')) return <StoresPage />
  if (path.startsWith('/store/')) return <StorePage id={seg(1)} />

  if (path.startsWith('/brand')) return <BrandPage name={seg(1) || ''} />
  if (path.startsWith('/p')) return <ProductPage id={seg(1)} />

  if (path.startsWith('/c')) {
    const [, dept, sub, leaf] = parts
    if (!dept) return <CategoriesPage />
    return <Listing mode="category" dept={dept} sub={sub} leaf={leaf} />
  }
  return <NotFound />
}

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <StoreProvider>
          <a href="#main" className="skip-link">تجاوز إلى المحتوى</a>
          <Header />
          <main id="main"><Routes /></main>
          <Footer />
          <BottomNav />
        </StoreProvider>
      </AuthProvider>
    </RouterProvider>
  )
}

function RouteContent() {
  const { path } = useRouter()
  return (
    <main id="main">
      <RouteErrorBoundary key={path}>
        <Routes />
      </RouteErrorBoundary>
    </main>
  )
}
