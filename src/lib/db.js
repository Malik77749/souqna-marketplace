import {
  collection, doc, addDoc, setDoc, getDoc, getDocs, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp, arrayUnion, Timestamp
} from 'firebase/firestore'
import { db } from './firebase.js'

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
    city: 'الرياض',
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
export async function listProducts({ storeId = null, status = 'published', max = 200, dept = null } = {}) {
  const parts = [col('products')]
  if (storeId) parts.push(where('storeId', '==', storeId))
  if (status) parts.push(where('status', '==', status))
  if (dept) parts.push(where('dept', '==', dept))
  parts.push(limit(max))
  const snap = await getDocs(query(...parts))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function allProductsAdmin() {
  const snap = await getDocs(query(col('products'), orderBy('createdAt', 'desc'), limit(300)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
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
  const ref = await addDoc(col('orders'), {
    ...payload,
    status: 'placed',
    createdAt: serverTimestamp()
  })
  return ref.id
}

export async function myOrders(uid) {
  const snap = await getDocs(query(col('orders'), where('uid', '==', uid), limit(50)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
}

export async function storeOrders(merchantUid) {
  const snap = await getDocs(query(col('orders'), where('merchantIds', 'array-contains', merchantUid), limit(100)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
}

export async function allOrders() {
  const snap = await getDocs(query(col('orders'), orderBy('createdAt', 'desc'), limit(200)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function setOrderStatus(id, status) {
  await updateDoc(doc(db, 'orders', id), { status })
}

/* --------------------------- categories -------------------------- */
export async function listCategories() {
  const snap = await getDocs(query(col('categories'), orderBy('order', 'asc'), limit(240)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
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
  return snap.exists() ? snap.data() : { name: 'سوقنا', currency: 'SAR', commission: 5, cities: ['الرياض'] }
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
