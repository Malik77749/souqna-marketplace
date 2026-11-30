import { dbConfig } from './firebase.js'
import { auth } from './firebase.js'

export const ADMIN_COLLECTIONS = [
  { id: 'products', label: 'المنتجات', icon: '▦' },
  { id: 'categories', label: 'الأقسام والتصنيفات', icon: '▤' },
  { id: 'brands', label: 'العلامات التجارية', icon: '◇' },
  { id: 'orders', label: 'الطلبات', icon: '▣' },
  { id: 'customers', label: 'العملاء', icon: '♙' },
  { id: 'inventory', label: 'المخزون', icon: '▥' },
  { id: 'promotions', label: 'العروض والخصومات', icon: '٪' },
  { id: 'sellers', label: 'البائعون', icon: '⌂' },
  { id: 'settings', label: 'إعدادات المتجر', icon: '⚙' },
  { id: 'adminUsers', label: 'صلاحيات الإدارة', icon: '♧' }
]

const DOCUMENTS_URL = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(dbConfig.projectId)}/databases/(default)/documents`

function decodeValue(value) {
  if ('nullValue' in value) return null
  if ('stringValue' in value) return value.stringValue
  if ('booleanValue' in value) return value.booleanValue
  if ('integerValue' in value) return Number(value.integerValue)
  if ('doubleValue' in value) return value.doubleValue
  if ('timestampValue' in value) return value.timestampValue
  if ('referenceValue' in value) return value.referenceValue
  if ('bytesValue' in value) return value.bytesValue
  if ('geoPointValue' in value) return value.geoPointValue
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decodeValue)
  if ('mapValue' in value) return decodeFields(value.mapValue.fields || {})
  return null
}

function decodeFields(fields) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decodeValue(value)]))
}

function encodeValue(value) {
  if (value === null) return { nullValue: null }
  if (typeof value === 'string') return { stringValue: value }
  if (typeof value === 'boolean') return { booleanValue: value }
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value }
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encodeValue) } }
  if (typeof value === 'object') return { mapValue: { fields: encodeFields(value) } }
  throw new Error('أنواع البيانات المدعومة: نص، رقم، true/false، مصفوفة أو كائن JSON.')
}

function encodeFields(data) {
  return Object.fromEntries(Object.entries(data).map(([key, value]) => [key, encodeValue(value)]))
}

async function authorizedFetch(path, init = {}) {
  const user = auth?.currentUser
  if (!user) throw new Error('انتهت جلسة Firebase؛ سجّل الدخول مجدداً.')
  const token = await user.getIdToken()
  const response = await fetch(`${DOCUMENTS_URL}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers || {}) }
  })
  if (response.status === 204) return null
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = body?.error?.message || `Firestore REST رفض الطلب (${response.status}).`
    throw new Error(message)
  }
  return body
}

export async function loadRecords(collectionId) {
  const documents = []
  let pageToken = ''
  do {
    const query = new URLSearchParams({ pageSize: '1000' })
    if (pageToken) query.set('pageToken', pageToken)
    const result = await authorizedFetch(`/${encodeURIComponent(collectionId)}?${query}`)
    documents.push(...(result.documents || []))
    pageToken = result.nextPageToken || ''
  } while (pageToken)
  return documents.map((entry) => ({
    id: entry.name.split('/').pop(),
    data: decodeFields(entry.fields || {})
  }))
}

export async function countRecords(collectionId) {
  return (await loadRecords(collectionId)).length
}

export async function saveRecord(collectionId, id, value) {
  const path = `/${encodeURIComponent(collectionId)}${id ? `/${encodeURIComponent(id)}` : ''}`
  const result = await authorizedFetch(path, {
    method: id ? 'PATCH' : 'POST',
    body: JSON.stringify({ fields: encodeFields(value) })
  })
  return result.name.split('/').pop()
}

export async function removeRecord(collectionId, id) {
  await authorizedFetch(`/${encodeURIComponent(collectionId)}/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
