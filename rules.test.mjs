import fs from 'node:fs'
import {
  initializeTestEnvironment, assertFails, assertSucceeds
} from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, addDoc, collection, getDocs, query, where, orderBy } from 'firebase/firestore'

const ADMIN = 'admin-uid-0001'
const MERCH_A = 'merchant-a-1111'
const MERCH_B = 'merchant-b-2222'
const BUYER = 'buyer-000000001'
const PASS = []
const FAIL = []

function ok(name, res) {
  if (res.status === 'ok') { OK(ok, res); } // placeholder
}
async function check(name, fn, expect) {
  // both assertion helpers throw only when the expectation is violated
  let passed = false, err = ''
  try { await fn(); passed = true }
  catch (e) { passed = false; err = e.code || String(e.message).slice(0, 60) }
  ;(passed ? PASS : FAIL).push(`${passed ? 'PASS' : 'FAIL'} ${name} (expected ${expect}${err ? ' · got ' + err : ''})`)
}

const testEnv = await initializeTestEnvironment({
  projectId: 'souqna-a3cdd',
  firestore: { rules: fs.readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 }
})

await testEnv.clearFirestore()

// seed with rules disabled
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
  await setDoc(doc(db, 'orders', 'ordA'), { uid: BUYER, status: 'placed', total: 100, merchantIds: [MERCH_A], storeIds: ['storeA'] })
})

const as = (u) => testEnv.authenticatedContext(u, { email: `${u}@x.com` }).firestore()
const anon = testEnv.unauthenticatedContext().firestore()

// ── public catalogue
await check('anonymous reads a published product', async () => {
  await assertSucceeds(getDoc(doc(anon, 'products/pPubA')))
}, 'allow')
await check('anonymous reads a pending (unreviewed) product', async () => {
  await assertFails(getDoc(doc(anon, 'products/pDraftB')))
}, 'deny')
await check('anonymous lists a live store', async () => {
  await assertSucceeds(getDoc(doc(anon, 'stores/storeA')))
}, 'allow')
await check('anonymous reads a suspended store', async () => {
  await assertFails(getDoc(doc(anon, 'stores/storeC')))
}, 'deny')
await check('anonymous reads categories', async () => {
  await assertSucceeds(getDocs(query(collection(anon, 'categories'))))
}, 'allow')

// ── buyer limits
await check('buyer cannot create a product', async () => {
  await assertFails(setDoc(doc(as(BUYER), 'products/hack1'), { title: 'x', storeId: 'storeA', ownerId: BUYER, status: 'pending', price: 10 }))
}, 'deny')
await check('buyer cannot read another user profile', async () => {
  await assertFails(getDoc(doc(as(BUYER), 'users/' + MERCH_A)))
}, 'deny')
await check('buyer cannot write roles', async () => {
  await assertFails(setDoc(doc(as(BUYER), 'roles/' + BUYER), { role: 'admin' }))
}, 'deny')
await check('buyer submits a merchant application as self', async () => {
  await assertSucceeds(setDoc(doc(as(BUYER), 'storeApplications/app1'), {
    uid: BUYER, ownerEmail: `${BUYER}@x.com`, storeName: 'متجري', status: 'pending'
  }))
}, 'allow')
await check('buyer cannot forge an application for someone else', async () => {
  await assertFails(setDoc(doc(as(BUYER), 'storeApplications/app2'), {
    uid: MERCH_A, ownerEmail: 'a@x.com', storeName: 'منتحل', status: 'pending'
  }))
}, 'deny')

// ── merchant isolation
await check('merchant A creates a product in own store', async () => {
  await assertSucceeds(setDoc(doc(as(MERCH_A), 'products/newA'), {
    title: 'منتج جديد', storeId: 'storeA', ownerId: MERCH_A, status: 'pending', price: 99
  }))
}, 'allow')
await check('merchant A cannot insert a product into store B', async () => {
  await assertFails(setDoc(doc(as(MERCH_A), 'products/evil'), {
    title: 'تسلل', storeId: 'storeB', ownerId: MERCH_A, status: 'pending', price: 99
  }))
}, 'deny')
await check('merchant A cannot read store B draft product', async () => {
  await assertFails(getDoc(doc(as(MERCH_A), 'products/pDraftB')))
}, 'deny')
await check('merchant B cannot edit merchant A product', async () => {
  await assertFails(setDoc(doc(as(MERCH_B), 'products/pPubA'), { title: 'تلاعب', storeId: 'storeA', ownerId: MERCH_A, status: 'published', price: 1 }))
}, 'deny')
await check('merchant cannot self-activate a suspended store', async () => {
  await assertFails(setDoc(doc(as(MERCH_B), 'stores/storeC'), { name: 'موقوف', ownerId: MERCH_B, status: 'active', ownerEmail: 'b@x.com' }))
}, 'deny')

// ── merchant sees only own orders
await check('merchant A queries own orders by merchantIds', async () => {
  await assertSucceeds(getDocs(query(collection(as(MERCH_A), 'orders'), where('merchantIds', 'array-contains', MERCH_A))))
}, 'allow')
await check('merchant B queries orders of merchant A', async () => {
  await assertFails(getDoc(doc(as(MERCH_B), 'orders/ordA')))
}, 'deny')

await check('merchant cannot self-publish a pending product', async () => {
  await assertFails(setDoc(doc(as(MERCH_A), 'products/newA'), {
    title: 'منتج جديد', storeId: 'storeA', ownerId: MERCH_A, status: 'published', price: 99
  }))
}, 'deny')

// ── admin
await check('admin reads a pending product', async () => {
  await assertSucceeds(getDoc(doc(as(ADMIN), 'products/pDraftB')))
}, 'allow')
await check('admin suspends store B', async () => {
  await assertSucceeds(setDoc(doc(as(ADMIN), 'stores/storeB'), { name: 'متجر ب', ownerId: MERCH_B, status: 'suspended', ownerEmail: 'b@x.com' }))
}, 'allow')
await check('admin approves an application', async () => {
  await assertSucceeds(setDoc(doc(as(ADMIN), 'storeApplications/app1'), { uid: BUYER, ownerEmail: `${BUYER}@x.com`, storeName: 'متجري', status: 'approved' }))
}, 'allow')
await check('admin cannot change own role', async () => {
  await assertFails(setDoc(doc(as(ADMIN), 'roles/' + ADMIN), { role: 'buyer' }))
}, 'deny')
await check('admin lists all products for review', async () => {
  await assertSucceeds(getDocs(query(collection(as(ADMIN), 'products'), orderBy('createdAt', 'desc'))))
}, 'allow')

// ── order write path
await check('signed-in buyer places an order with merchantIds', async () => {
  await assertSucceeds(addDoc(collection(as(BUYER), 'orders'), {
    uid: BUYER, status: 'placed', total: 250, merchantIds: [MERCH_A], storeIds: ['storeA'], items: [],
    createdAt: new Date()
  }))
}, 'allow')
await check('anonymous cannot place an order', async () => {
  await assertFails(addDoc(collection(anon, 'orders'), { uid: 'x', status: 'placed', total: 10, merchantIds: [], storeIds: [], items: [] }))
}, 'deny')

await check('buyer lists own orders (query filtered by uid)', async () => {
  await assertSucceeds(getDocs(query(collection(as(BUYER), 'orders'), where('uid', '==', BUYER))))
}, 'allow')
await check('buyer lists every order without a filter', async () => {
  await assertFails(getDocs(query(collection(as(BUYER), 'orders'), orderBy('total'))))
}, 'deny')
await check('admin lists the user directory', async () => {
  await assertSucceeds(getDocs(query(collection(as(ADMIN), 'users'), orderBy('email'))))
}, 'allow')
await check('buyer lists the whole user directory', async () => {
  await assertFails(getDocs(query(collection(as(BUYER), 'users'), orderBy('email'))))
}, 'deny')

await testEnv.cleanup()
console.log(PASS.join('\n'))
console.log(FAIL.join('\n') || '')
console.log(`\nRESULT  passed=${PASS.length}  failed=${FAIL.length}`)
process.exit(FAIL.length ? 1 : 0)
