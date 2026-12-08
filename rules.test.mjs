import fs from 'node:fs'
import {
  initializeTestEnvironment, assertFails, assertSucceeds
} from '@firebase/rules-unit-testing'
import {
  doc, getDoc, setDoc, addDoc, collection, collectionGroup, getDocs,
  query, where, orderBy, limit, updateDoc, writeBatch, serverTimestamp
} from 'firebase/firestore'

const ADMIN = 'admin-uid-0001'
const MERCH_A = 'merchant-a-1111'
const MERCH_B = 'merchant-b-2222'
const BUYER = 'buyer-000000001'
const PASS = []
const FAIL = []

async function check(name, fn, expect) {
  let passed = false, err = ''
  try { await fn(); passed = true }
  catch (e) { passed = false; err = e.code || String(e.message).slice(0, 90) }
  ;(passed ? PASS : FAIL).push(`${passed ? 'PASS' : 'FAIL'} ${name} (expected ${expect}${err ? ' · got ' + err : ''})`)
}

const testEnv = await initializeTestEnvironment({
  projectId: 'souqna-a3cdd',
  firestore: { rules: fs.readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 }
})

await testEnv.clearFirestore()

await testEnv.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore()
  await setDoc(doc(db, 'roles', ADMIN), { role: 'admin' })
  await setDoc(doc(db, 'roles', MERCH_A), { role: 'merchant', storeId: 'storeA' })
  await setDoc(doc(db, 'roles', MERCH_B), { role: 'merchant', storeId: 'storeB' })
  await setDoc(doc(db, 'roles', BUYER), { role: 'buyer' })
  await setDoc(doc(db, 'stores', 'storeA'), { name: 'متجر أ', ownerId: MERCH_A, status: 'active', ownerEmail: 'a@x.com' })
  await setDoc(doc(db, 'stores', 'storeB'), { name: 'متجر ب', ownerId: MERCH_B, status: 'active', ownerEmail: 'b@x.com' })
  await setDoc(doc(db, 'stores', 'storeC'), { name: 'موقوف', ownerId: MERCH_B, status: 'suspended' })
  await setDoc(doc(db, 'products', 'pPubA'), { title: 'منتج منشور', storeId: 'storeA', ownerId: MERCH_A, status: 'published', price: 100 })
  await setDoc(doc(db, 'products', 'pDraftB'), { title: 'مسودة ب', storeId: 'storeB', ownerId: MERCH_B, status: 'pending', price: 50 })
  await setDoc(doc(db, 'orders', 'ordShared'), {
    uid: BUYER, status: 'placed', total: 150, buyerName: 'مشتري اصطناعي', buyerPhone: '000000000',
    address: { street: 'عنوان اصطناعي' }, items: [{ id: 'pPubA' }, { id: 'pDraftB' }], createdAt: new Date()
  })
  await setDoc(doc(db, 'orders', 'ordShared', 'merchantOrders', MERCH_A), {
    orderId: 'ordShared', merchantId: MERCH_A, storeId: 'storeA', subtotal: 100,
    buyerName: 'مشتري اصطناعي', buyerPhone: '000000000', address: { street: 'عنوان اصطناعي' },
    items: [{ id: 'pPubA', title: 'منتج أ', qty: 1, price: 100 }], status: 'placed', createdAt: new Date()
  })
  await setDoc(doc(db, 'orders', 'ordShared', 'merchantOrders', MERCH_B), {
    orderId: 'ordShared', merchantId: MERCH_B, storeId: 'storeB', subtotal: 50,
    buyerName: 'مشتري اصطناعي', buyerPhone: '000000000', address: { street: 'عنوان اصطناعي' },
    items: [{ id: 'pDraftB', title: 'منتج ب', qty: 1, price: 50 }], status: 'placed', createdAt: new Date()
  })
})

const as = (u) => testEnv.authenticatedContext(u, { email: `${u}@x.com` }).firestore()
const anon = testEnv.unauthenticatedContext().firestore()

await check('anonymous reads a published product', async () => assertSucceeds(getDoc(doc(anon, 'products/pPubA'))), 'allow')
await check('anonymous reads a pending product', async () => assertFails(getDoc(doc(anon, 'products/pDraftB'))), 'deny')
await check('anonymous reads an active store', async () => assertSucceeds(getDoc(doc(anon, 'stores/storeA'))), 'allow')
await check('anonymous reads a suspended store', async () => assertFails(getDoc(doc(anon, 'stores/storeC'))), 'deny')
await check('anonymous reads categories', async () => assertSucceeds(getDocs(query(collection(anon, 'categories')))), 'allow')

await check('buyer cannot create a product', async () => assertFails(setDoc(doc(as(BUYER), 'products/hack1'), {
  title: 'x', storeId: 'storeA', ownerId: BUYER, status: 'pending', price: 10
})), 'deny')
await check('buyer cannot read another user profile', async () => assertFails(getDoc(doc(as(BUYER), 'users/' + MERCH_A))), 'deny')
await check('buyer cannot write roles', async () => assertFails(setDoc(doc(as(BUYER), 'roles/' + BUYER), { role: 'admin' })), 'deny')
await check('buyer submits a merchant application as self', async () => assertSucceeds(setDoc(doc(as(BUYER), 'storeApplications/app1'), {
  uid: BUYER, ownerEmail: `${BUYER}@x.com`, storeName: 'متجري', status: 'pending'
})), 'allow')
await check('buyer cannot forge an application for someone else', async () => assertFails(setDoc(doc(as(BUYER), 'storeApplications/app2'), {
  uid: MERCH_A, ownerEmail: 'a@x.com', storeName: 'منتحل', status: 'pending'
})), 'deny')

await check('merchant A creates a product in own store', async () => assertSucceeds(setDoc(doc(as(MERCH_A), 'products/newA'), {
  title: 'منتج جديد', storeId: 'storeA', ownerId: MERCH_A, status: 'pending', price: 99
})), 'allow')
await check('merchant A lists products only with an owner-scoped store query', async () => {
  const snap = await assertSucceeds(getDocs(query(collection(as(MERCH_A), 'products'),
    where('storeId', '==', 'storeA'), where('ownerId', '==', MERCH_A))))
  if (snap.docs.some((d) => d.data().ownerId !== MERCH_A)) throw new Error('cross-merchant product leaked')
}, 'allow own products only')
await check('merchant A cannot query store products without owner scope', async () => assertFails(getDocs(query(
  collection(as(MERCH_A), 'products'), where('storeId', '==', 'storeA')
))), 'deny unsafe query')
await check('merchant A cannot insert a product into store B', async () => assertFails(setDoc(doc(as(MERCH_A), 'products/evil'), {
  title: 'تسلل', storeId: 'storeB', ownerId: MERCH_A, status: 'pending', price: 99
})), 'deny')
await check('merchant A cannot read store B draft product', async () => assertFails(getDoc(doc(as(MERCH_A), 'products/pDraftB'))), 'deny')
await check('merchant B cannot edit merchant A product', async () => assertFails(setDoc(doc(as(MERCH_B), 'products/pPubA'), {
  title: 'تلاعب', storeId: 'storeA', ownerId: MERCH_A, status: 'published', price: 1
})), 'deny')
await check('merchant cannot self-activate a suspended store', async () => assertFails(setDoc(doc(as(MERCH_B), 'stores/storeC'), {
  name: 'موقوف', ownerId: MERCH_B, status: 'active', ownerEmail: 'b@x.com'
})), 'deny')
await check('merchant cannot self-publish a pending product', async () => assertFails(setDoc(doc(as(MERCH_A), 'products/newA'), {
  title: 'منتج جديد', storeId: 'storeA', ownerId: MERCH_A, status: 'published', price: 99
})), 'deny')

await check('merchant A reads only their own merchant order via filtered collection group', async () => {
  const snap = await assertSucceeds(getDocs(query(collectionGroup(as(MERCH_A), 'merchantOrders'), where('merchantId', '==', MERCH_A))))
  if (snap.docs.some((d) => d.data().items.some((item) => item.id === 'pDraftB'))) throw new Error('cross-merchant item leaked')
}, 'allow own rows only')
await check('merchant B cannot query merchant A order rows', async () => assertFails(getDocs(query(
  collectionGroup(as(MERCH_B), 'merchantOrders'), where('merchantId', '==', MERCH_A)
))), 'deny')
await check('merchant A cannot read the shared parent containing all items and buyer data', async () => assertFails(getDoc(doc(as(MERCH_A), 'orders/ordShared'))), 'deny')
await check('merchant A cannot read merchant B suborder', async () => assertFails(getDoc(doc(as(MERCH_A), `orders/ordShared/merchantOrders/${MERCH_B}`))), 'deny')
await check('merchant A can read their own suborder', async () => assertSucceeds(getDoc(doc(as(MERCH_A), `orders/ordShared/merchantOrders/${MERCH_A}`))), 'allow')
await check('merchant A updates only own order status', async () => assertSucceeds(updateDoc(doc(as(MERCH_A), `orders/ordShared/merchantOrders/${MERCH_A}`), {
  status: 'processing', updatedAt: serverTimestamp()
})), 'allow')
await check('merchant cannot change status and amount together', async () => assertFails(updateDoc(doc(as(MERCH_A), `orders/ordShared/merchantOrders/${MERCH_A}`), {
  status: 'processing', subtotal: 1, updatedAt: serverTimestamp()
})), 'deny')
await check('merchant cannot change own suborder amount', async () => assertFails(updateDoc(doc(as(MERCH_A), `orders/ordShared/merchantOrders/${MERCH_A}`), {
  subtotal: 1, updatedAt: serverTimestamp()
})), 'deny')
await check('merchant cannot change buyer phone', async () => assertFails(updateDoc(doc(as(MERCH_A), `orders/ordShared/merchantOrders/${MERCH_A}`), {
  buyerPhone: '111111111', updatedAt: serverTimestamp()
})), 'deny')
await check('merchant cannot change buyer address', async () => assertFails(updateDoc(doc(as(MERCH_A), `orders/ordShared/merchantOrders/${MERCH_A}`), {
  address: { street: 'تغيير' }, updatedAt: serverTimestamp()
})), 'deny')
await check('merchant cannot update parent total', async () => assertFails(updateDoc(doc(as(MERCH_A), 'orders/ordShared'), { total: 1 })), 'deny')
await check('buyer cannot update order total after checkout', async () => assertFails(updateDoc(doc(as(BUYER), 'orders/ordShared'), { total: 1 })), 'deny')
await check('buyer can cancel own order without editing buyer data or total', async () => assertSucceeds(updateDoc(doc(as(BUYER), 'orders/ordShared'), {
  status: 'cancelled', updatedAt: serverTimestamp()
})), 'allow')

await check('merchant cannot create a forged suborder for a store they do not own', async () => {
  const buyerDb = as(BUYER)
  const root = doc(collection(buyerDb, 'orders'))
  const batch = writeBatch(buyerDb)
  batch.set(root, { uid: BUYER, status: 'placed', total: 10, items: [], createdAt: new Date() })
  batch.set(doc(buyerDb, 'orders', root.id, 'merchantOrders', MERCH_B), {
    orderId: root.id, merchantId: MERCH_B, storeId: 'storeA', status: 'placed', items: [], subtotal: 0
  })
  await assertFails(batch.commit())
}, 'deny')
await check('buyer places parent and own-store child atomically', async () => {
  const buyerDb = as(BUYER)
  const root = doc(collection(buyerDb, 'orders'))
  const batch = writeBatch(buyerDb)
  const item = { id: 'pPubA', qty: 1, price: 100, title: 'منتج منشور', storeId: 'storeA', storeName: 'متجر أ', merchantId: MERCH_A, color: null, size: null, emoji: '📦', tone: 'neutral' }
  batch.set(root, { uid: BUYER, status: 'placed', total: 100, buyerName: 'مشتري اصطناعي', buyerPhone: '000000000', address: { street: 'عنوان اصطناعي' }, items: [item], createdAt: new Date() })
  batch.set(doc(buyerDb, 'orders', root.id, 'merchantOrders', 'line-a'), {
    orderId: root.id, merchantId: MERCH_A, storeId: 'storeA', status: 'placed', subtotal: 100,
    items: [item], buyerName: 'مشتري اصطناعي', buyerPhone: '000000000', address: { street: 'عنوان اصطناعي' }
  })
  await assertSucceeds(batch.commit())
}, 'allow')
await check('buyer cannot forge a merchant line or its price/title', async () => {
  const buyerDb = as(BUYER)
  const root = doc(collection(buyerDb, 'orders'))
  const batch = writeBatch(buyerDb)
  const fake = { id: 'pPubA', qty: 1, price: 1, title: 'منتج مزور', storeId: 'storeA', storeName: 'متجر أ', merchantId: MERCH_A }
  batch.set(root, { uid: BUYER, status: 'placed', total: 1, buyerName: 'مشتري', buyerPhone: '000000000', address: { street: 'عنوان' }, items: [fake], createdAt: new Date() })
  batch.set(doc(buyerDb, 'orders', root.id, 'merchantOrders', 'fake-line'), {
    orderId: root.id, merchantId: MERCH_A, storeId: 'storeA', status: 'placed', subtotal: 1,
    items: [fake], buyerName: 'مشتري', buyerPhone: '000000000', address: { street: 'عنوان' }
  })
  await assertFails(batch.commit())
}, 'deny')
await check('buyer cannot attach a merchant row with mismatched buyer data', async () => {
  const buyerDb = as(BUYER)
  const root = doc(collection(buyerDb, 'orders'))
  const batch = writeBatch(buyerDb)
  batch.set(root, { uid: BUYER, status: 'placed', total: 100, buyerName: 'المشتري', buyerPhone: '111', address: { street: 'أ' }, items: [], createdAt: new Date() })
  const item = { id: 'pPubA', qty: 1, price: 100, title: 'منتج منشور', storeId: 'storeA', merchantId: MERCH_A }
  batch.set(doc(buyerDb, 'orders', root.id, 'merchantOrders', 'line-a'), {
    orderId: root.id, merchantId: MERCH_A, storeId: 'storeA', status: 'placed', subtotal: 100,
    items: [item], buyerName: 'شخص آخر', buyerPhone: '999', address: { street: 'ب' }
  })
  await assertFails(batch.commit())
}, 'deny')
await check('buyer cannot add a merchant row beneath an existing order', async () => {
  const buyerDb = as(BUYER)
  await assertFails(setDoc(doc(buyerDb, 'orders/ordShared/merchantOrders/' + MERCH_A), {
    orderId: 'ordShared', merchantId: MERCH_A, storeId: 'storeA', status: 'placed', subtotal: 100,
    items: [{ id: 'pPubA', qty: 1, price: 100 }], buyerName: 'مشتري اصطناعي', buyerPhone: '000000000', address: { street: 'عنوان اصطناعي' }
  }))
}, 'deny')
await check('anonymous cannot place an order', async () => assertFails(addDoc(collection(anon, 'orders'), {
  uid: 'x', status: 'placed', total: 10, items: []
})), 'deny')
await check('buyer lists own orders with uid filter', async () => assertSucceeds(getDocs(query(collection(as(BUYER), 'orders'), where('uid', '==', BUYER)))), 'allow')
await check('buyer cannot list every order', async () => assertFails(getDocs(query(collection(as(BUYER), 'orders'), orderBy('total')))), 'deny')

await check('admin reads a pending product', async () => assertSucceeds(getDoc(doc(as(ADMIN), 'products/pDraftB'))), 'allow')
await check('admin suspends store B', async () => assertSucceeds(setDoc(doc(as(ADMIN), 'stores/storeB'), {
  name: 'متجر ب', ownerId: MERCH_B, status: 'suspended', ownerEmail: 'b@x.com'
})), 'allow')
await check('admin approves an application', async () => assertSucceeds(setDoc(doc(as(ADMIN), 'storeApplications/app1'), {
  uid: BUYER, ownerEmail: `${BUYER}@x.com`, storeName: 'متجري', status: 'approved'
})), 'allow')
await check('admin cannot change own role', async () => assertFails(setDoc(doc(as(ADMIN), 'roles/' + ADMIN), { role: 'buyer' })), 'deny')
await check('admin lists products lacking createdAt using an unordered bounded query', async () => {
  const snap = await assertSucceeds(getDocs(query(collection(as(ADMIN), 'products'), limit(1000))))
  if (!snap.docs.some((d) => d.id === 'pPubA')) throw new Error('product without createdAt omitted')
}, 'allow')
await check('admin reads shared order parent and buyer detail', async () => assertSucceeds(getDoc(doc(as(ADMIN), 'orders/ordShared'))), 'allow')
await check('admin reads either merchant child order', async () => assertSucceeds(getDoc(doc(as(ADMIN), `orders/ordShared/merchantOrders/${MERCH_B}`))), 'allow')

await testEnv.cleanup()
console.log(PASS.join('\n'))
console.log(FAIL.join('\n') || '')
console.log(`\nRESULT  passed=${PASS.length}  failed=${FAIL.length}`)
process.exit(FAIL.length ? 1 : 0)
