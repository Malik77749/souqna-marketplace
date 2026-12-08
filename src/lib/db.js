import {
  collection, doc, addDoc, setDoc, getDoc, getDocs, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp, arrayUnion, Timestamp,
  collectionGroup, writeBatch, runTransaction
} from 'firebase/firestore'
import { db } from './firebase.js'
import { DEPARTMENTS } from '../data/catalog.js'

/* ══════════════════════════════════════════════════════════
   Firestore data layer — every helper talks to the real DB.
   ══════════════════════════════════════════════════════════ */

const col = (n) => collection(db, n)

/* ----------------------------- users ----------------------------- */
export async function ensureUser(u) {
  const ref = doc(db, 'users', u.uid)
  const snap = await getDoc(ref)
  if (snap.exists()) return { id: snap.id, ...snap.data() }
  const base = {
    name: u.displayName || (u.email || '').split('@')[0] || 'مستخدم سوقنا',
    email: u.email || '',
    phone: u.phoneNumber || '',
    photoURL: u.photoURL || '',
    city: 'صنعاء',
    createdAt: serverTimestamp()
  }
  await setDoc(ref, base, { merge: true })
  return { id: u.uid, ...base }
}

export async function updateUserProfile(uid, patch) {
  await setDoc(doc(db, 'users', uid), patch, { merge: true })
}

export async function getUserRole(uid) {
  const snap = await getDoc(doc(db, 'roles', uid))
  return snap.exists() ? snap.data().role : 'buyer'
}

/* --------------------------- wishlist ---------------------------- */
export async function listWishlist(uid) {
  const snap = await getDocs(col('users/' + uid + '/wishlist'))
  return snap.docs.map((d) => d.id)
}
export async function addWish(uid, productId) {
  await setDoc(doc(db, 'users', uid, 'wishlist', productId), { addedAt: serverTimestamp() })
}
export async function removeWish(uid, productId) {
  await deleteDoc(doc(db, 'users', uid, 'wishlist', productId))
}

/* -------------------------- applications ------------------------- */
export async function applyAsMerchant(payload) {
  const ref = await addDoc(col('storeApplications'), {
    ...payload,
    status: 'pending',
    createdAt: serverTimestamp()
  })
  return ref.id
}

export async function listApplications() {
  const snap = await getDocs(query(col('storeApplications'), orderBy('createdAt', 'desc'), limit(100)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function myApplications(uid) {
  const snap = await getDocs(query(col('storeApplications'), where('uid', '==', uid), limit(20)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function reviewApplication(appId, decision, note = '') {
  await updateDoc(doc(db, 'storeApplications', appId), {
    status: decision,
    reviewNote: note,
    reviewedAt: serverTimestamp()
  })
}

/* ----------------------------- stores ---------------------------- */
export async function listStores({ onlyActive = true } = {}) {
  const q = onlyActive
    ? query(col('stores'), where('status', '==', 'active'), limit(120))
    : query(col('stores'), limit(200))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
}

export async function getStore(id) {
  const snap = await getDoc(doc(db, 'stores', id))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export async function storeOfOwner(uid) {
  const snap = await getDocs(query(col('stores'), where('ownerId', '==', uid), limit(5)))
  return snap.empty ? null : { id: snap.docs[0].id, ...snap.docs[0].data() }
}

export async function createStore(data) {
  const ref = await addDoc(col('stores'), {
    ...data,
    status: 'active',
    rating: 5,
    products: 0,
    createdAt: serverTimestamp()
  })
  return ref.id
}

export async function updateStore(id, patch) {
  await updateDoc(doc(db, 'stores', id), patch)
}

export async function setStoreStatus(id, status) {
  await updateDoc(doc(db, 'stores', id), { status })
}

/* ---------------------------- products --------------------------- */
export async function listProducts({ storeId = null, ownerId = null, status = 'published', max = 200, dept = null } = {}) {
  const parts = [col('products')]
  if (storeId) parts.push(where('storeId', '==', storeId))
  if (ownerId) parts.push(where('ownerId', '==', ownerId))
  if (status) parts.push(where('status', '==', status))
  if (dept) parts.push(where('dept', '==', dept))
  parts.push(limit(max))
  const snap = await getDocs(query(...parts))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function allProductsAdmin() {
  const snap = await getDocs(query(col('products'), limit(1000)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt) || a.id.localeCompare(b.id))
}

export async function getProduct(id) {
  const snap = await getDoc(doc(db, 'products', id))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export async function createProduct(data) {
  const ref = await addDoc(col('products'), {
    rating: 4.5, reviews: 0, sold: 0, createdAt: serverTimestamp(), ...data
  })
  return ref.id
}

export async function updateProduct(id, patch) {
  await updateDoc(doc(db, 'products', id), patch)
}

export async function deleteProduct(id) {
  await deleteDoc(doc(db, 'products', id))
}

export async function setProductStatus(id, status) {
  await updateDoc(doc(db, 'products', id), { status })
}

/* ----------------------------- orders ---------------------------- */
export async function placeOrder(payload) {
  const ref = doc(col('orders'))
  const batch = writeBatch(db)
  const { items = [], ...orderFields } = payload
  batch.set(ref, { ...orderFields, items, status: 'placed', createdAt: serverTimestamp() })

  const byMerchant = new Map()
  for (const item of items) {
    if (!item.merchantId || !item.storeId) continue
    const lines = byMerchant.get(item.merchantId) || []
    lines.push(item)
    byMerchant.set(item.merchantId, lines)
  }
  for (const [merchantId, merchantItems] of byMerchant) {
    for (const item of merchantItems) {
      const lineRef = doc(col(`orders/${ref.id}/merchantOrders`))
      batch.set(lineRef, {
        orderId: ref.id, merchantId, storeId: item.storeId, storeName: item.storeName || '', items: [item],
        subtotal: (Number(item.price) || 0) * (Number(item.qty) || 0),
        buyerName: payload.buyerName || '', buyerPhone: payload.buyerPhone || '', address: payload.address || {},
        status: 'placed', createdAt: serverTimestamp()
      })
    }
  }
  await batch.commit()
  return ref.id
}

export async function myOrders(uid) {
  const snap = await getDocs(query(col('orders'), where('uid', '==', uid), limit(50)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
}

export async function storeOrders(merchantUid) {
  const snap = await getDocs(query(collectionGroup(db, 'merchantOrders'), where('merchantId', '==', merchantUid), limit(1000)))
  const grouped = new Map()
  for (const d of snap.docs) {
    const data = d.data()
    const id = data.orderId || d.ref.parent.parent?.id || d.id
    const order = grouped.get(id) || { ...data, id, items: [], lineIds: [], subtotal: 0 }
    order.items.push(...(data.items || []))
    order.lineIds.push(d.id)
    order.subtotal += Number(data.subtotal) || 0
    grouped.set(id, order)
  }
  return [...grouped.values()].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
}

export async function allOrders() {
  const snap = await getDocs(query(col('orders'), orderBy('createdAt', 'desc'), limit(200)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function setOrderStatus(id, status) {
  await updateDoc(doc(db, 'orders', id), { status })
}

export async function setMerchantOrderStatus(id, merchantUid, status, lineIds = []) {
  if (!lineIds.length) throw new Error('merchant_order_not_found')
  const batch = writeBatch(db)
  lineIds.forEach((lineId) => batch.update(doc(db, 'orders', id, 'merchantOrders', lineId), { status, updatedAt: serverTimestamp() }))
  await batch.commit()
}

/* --------------------------- categories -------------------------- */
export async function listCategories() {
  const snap = await getDocs(query(col('categories'), orderBy('order', 'asc'), limit(1000)))
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }))
}

export async function restoreLeafCategories() {
  const expected = DEPARTMENTS.flatMap((dept) => dept.subs.flatMap((sub, subIndex) =>
    sub.children.map((name, index) => {
      const slug = encodeURIComponent(name.replace(/\s+/g, '-'))
      const id = `leaf__${dept.slug}__${sub.slug}__${slug}`
      return { id, name, slug, parent: sub.slug, dept: dept.slug, level: 3, enabled: true, order: (subIndex * 1000) + index * 10, icon: '📦', source: 'souqna-catalog' }
    })
  ))
  if (expected.length !== 381) throw new Error(`Expected 381 taxonomy leaf labels; found ${expected.length}. No data was written.`)

  const current = await getDocs(col('categories'))
  const existing = new Map(current.docs.map((d) => [d.id, d.data()]))
  const conflicts = expected.filter((item) => {
    const found = existing.get(item.id)
    return found && (found.name !== item.name || found.parent !== item.parent || found.dept !== item.dept || found.level !== 3)
  })
  if (conflicts.length) throw new Error(`Found ${conflicts.length} existing category ID conflict(s). No data was written.`)

  const pending = expected.filter((item) => !existing.has(item.id))
  let writes = 0
  for (let offset = 0; offset < pending.length; offset += 20) {
    const chunk = pending.slice(offset, offset + 20)
    const results = await Promise.all(chunk.map((item) => runTransaction(db, async (transaction) => {
      const ref = doc(db, 'categories', item.id)
      const snap = await transaction.get(ref)
      if (snap.exists()) {
        const current = snap.data()
        if (current.name !== item.name || current.parent !== item.parent || current.dept !== item.dept || current.level !== 3) {
          throw new Error(`Category ID conflict at ${item.id}. Existing data was not changed.`)
        }
        return false
      }
      const { id, ...fields } = item
      transaction.set(ref, fields)
      return true
    })))
    writes += results.filter(Boolean).length
  }
  return { addedOrPreserved: expected.length, writes, categoryCountAfter: existing.size + writes }
}

export async function saveCategory(id, data) {
  if (id) await setDoc(doc(db, 'categories', id), data, { merge: true })
  else await addDoc(col('categories'), data)
}

export async function deleteCategory(id) {
  await deleteDoc(doc(db, 'categories', id))
}

/* --------------------------- platform ---------------------------- */
export async function getSettings() {
  const snap = await getDoc(doc(db, 'platform', 'settings'))
  return snap.exists() ? snap.data() : { name: 'سوقنا', currency: 'YER', commission: 5, cities: ['صنعاء'] }
}
export async function saveSettings(patch) {
  await setDoc(doc(db, 'platform', 'settings'), patch, { merge: true })
}

/* --------------------------- utilities --------------------------- */
export const ts = () => serverTimestamp()
export const toMillis = (v) => (v?.toMillis ? v.toMillis() : v instanceof Timestamp ? v.toMillis() : 0)
export const when = (v) => {
  const ms = toMillis(v)
  return ms ? new Date(ms).toLocaleDateString('ar-SA') : '—'
}
export { arrayUnion }
