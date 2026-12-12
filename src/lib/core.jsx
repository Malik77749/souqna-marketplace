import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/* ------------------------------------------------------------------
   Lightweight history router with backwards compatibility for hash links
   ------------------------------------------------------------------ */
const RouterCtx = createContext(null)

function parseRoute(raw) {
  const [pathPart, queryPart] = (raw || '/').split('?')
  const path = pathPart || '/'
  const query = Object.fromEntries(new URLSearchParams(queryPart || '').entries())
  return { path: path.startsWith('/') ? path : '/' + path, query }
}

export function parseHash(hash) {
  return parseRoute((hash || '').replace(/^#/, ''))
}

function parseLocation() {
  const { hash, pathname, search } = window.location
  return hash.startsWith('#/') ? parseHash(hash) : parseRoute(pathname + search)
}

export function RouterProvider({ children }) {
  const [route, setRoute] = useState(parseLocation)
  useEffect(() => {
    const syncRoute = () => {
      setRoute(parseLocation())
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    const onHash = () => {
      if (window.location.hash.startsWith('#/')) syncRoute()
    }
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('hashchange', onHash)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('hashchange', onHash)
    }
  }, [])

  const navigate = useCallback((to, opts = {}) => {
    const next = to.startsWith('/') ? to : '/' + to
    const current = window.location.pathname + window.location.search
    if (current === next && !window.location.hash.startsWith('#/')) {
      window.scrollTo({ top: 0 })
    } else {
      const method = opts.replace ? 'replaceState' : 'pushState'
      window.history[method]({}, '', next)
      setRoute(parseLocation())
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [])

  const value = useMemo(() => ({ ...route, navigate }), [route, navigate])
  return <RouterCtx.Provider value={value}>{children}</RouterCtx.Provider>
}

export function useRouter() {
  const ctx = useContext(RouterCtx)
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider')
  return ctx
}

export function Link({ to, children, className, onClick, ...rest }) {
  const { navigate } = useRouter()
  return (
    <a
      href={to.startsWith('/') ? to : '/' + to}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
        e.preventDefault()
        onClick && onClick(e)
        navigate(to)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}

/* ------------------------------------------------------------------
   Persistent customer store: cart, wishlist, recently viewed, orders,
   address and coupon. No admin roles or controls live in this store.
   ------------------------------------------------------------------ */
const StoreCtx = createContext(null)
const KEY = 'souqna.v1'

const EMPTY = {
  cart: [],          // {id, qty, opts:{color,size}}
  wishlist: [],      // [productId]
  viewed: [],        // [productId] most recent first
  orders: [],        // [{id, date, items, total, address, payment, status}]
  address: { city: 'صنعاء', district: '', street: '', phone: '', name: '' },
  coupon: null,
  user: { name: 'زائر', phone: '' }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...EMPTY }
    const saved = JSON.parse(raw)
    const { catOverrides: _legacyAdminOverrides, ...customerState } = saved || {}
    const restored = { ...EMPTY, ...customerState }
    const yemenCities = new Set(['صنعاء', 'عدن', 'تعز', 'الحديدة', 'إب', 'المكلا', 'ذمار', 'سيئون', 'مأرب', 'شبوة'])
    if (restored.address && !yemenCities.has(restored.address.city)) restored.address = { ...restored.address, city: 'صنعاء' }
    if (!['SOUQ10', 'YEMEN20', 'FREESHIP'].includes(restored.coupon)) restored.coupon = null
    const migrateProductId = (id) => id === 'thobe-white-saudi' ? 'thobe-white-classic' : id
    restored.cart = (restored.cart || []).map((line) => {
      const oldPrefix = 'thobe-white-saudi|'
      const sig = typeof line.sig === 'string' && line.sig.startsWith(oldPrefix)
        ? `thobe-white-classic${line.sig.slice('thobe-white-saudi'.length)}`
        : line.sig
      return { ...line, id: migrateProductId(line.id), sig }
    })
    restored.wishlist = (restored.wishlist || []).map(migrateProductId)
    restored.viewed = (restored.viewed || []).map(migrateProductId)
    restored.orders = (restored.orders || []).map((order) => ({ ...order, items: (order.items || []).map((item) => ({ ...item, id: migrateProductId(item.id) })) }))
    return restored
  } catch {
    return { ...EMPTY }
  }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* quota / private mode — ignore */
    }
  }, [state])

  const toast = useCallback((msg, ico = '✓') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, msg, ico }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600)
  }, [])

  const addToCart = useCallback((product, qty = 1, opts = {}) => {
    setState((s) => {
      const sig = `${product.id}|${opts.color || ''}|${opts.size || ''}`
      const idx = s.cart.findIndex((l) => l.sig === sig)
      const cart = [...s.cart]
      if (idx >= 0) cart[idx] = { ...cart[idx], qty: cart[idx].qty + qty }
      else cart.push({ sig, id: product.id, qty, color: opts.color || null, size: opts.size || null })
      return { ...s, cart }
    })
    toast('تمت الإضافة إلى السلة', '🛒')
  }, [toast])

  const setQty = useCallback((sig, qty) => {
    setState((s) => ({
      ...s,
      cart: qty <= 0
        ? s.cart.filter((l) => l.sig !== sig)
        : s.cart.map((l) => (l.sig === sig ? { ...l, qty } : l))
    }))
  }, [])

  const removeLine = useCallback((sig) => {
    setState((s) => ({ ...s, cart: s.cart.filter((l) => l.sig !== sig) }))
  }, [])

  const clearCart = useCallback(() => setState((s) => ({ ...s, cart: [], coupon: null })), [])

  const toggleWish = useCallback((id) => {
    let added = false
    setState((s) => {
      const has = s.wishlist.includes(id)
      added = !has
      return { ...s, wishlist: has ? s.wishlist.filter((x) => x !== id) : [id, ...s.wishlist] }
    })
    return added
  }, [])

  const markViewed = useCallback((id) => {
    setState((s) => ({ ...s, viewed: [id, ...s.viewed.filter((x) => x !== id)].slice(0, 18) }))
  }, [])

  const placeOrder = useCallback((order) => {
    const id = order.id || ('SQ' + Math.floor(100000 + Math.random() * 899999))
    const entry = { ...order, id, date: new Date().toISOString(), status: 'قيد التجهيز' }
    setState((s) => ({ ...s, orders: [entry, ...s.orders], cart: [], coupon: null }))
    return entry
  }, [])

  const setAddress = useCallback((address) => setState((s) => ({
    ...s,
    address,
    user: { ...s.user, name: address.name || 'زائر', phone: address.phone || '' }
  })), [])
  const setCoupon = useCallback((coupon) => setState((s) => ({ ...s, coupon })), [])
  const value = useMemo(() => ({
    ...state,
    cartCount: state.cart.reduce((n, l) => n + l.qty, 0),
    toast,
    addToCart, setQty, removeLine, clearCart, toggleWish, markViewed,
    placeOrder, setAddress, setCoupon
  }), [state, toast, addToCart, setQty, removeLine, clearCart, toggleWish, markViewed, placeOrder, setAddress, setCoupon])

  return (
    <StoreCtx.Provider value={value}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div className="toast" key={t.id}>
            <span className="t-ico">{t.ico}</span>
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </StoreCtx.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

/* small helpers */
export const formatAmount = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(n) || 0)
export const discountPct = (now, old) => (old && old > now ? Math.round(((old - now) / old) * 100) : 0)
