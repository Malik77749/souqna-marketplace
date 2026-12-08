import React, { createContext, useContext, useEffect, useState } from 'react'
import { setLiveCatalog } from './catalog.js'

const CatalogContext = createContext(0)
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY
const configured = Boolean(projectId && apiKey)
const API = configured
  ? `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents`
  : ''

function decode(value) {
  if ('nullValue' in value) return null
  if ('stringValue' in value) return value.stringValue
  if ('booleanValue' in value) return value.booleanValue
  if ('integerValue' in value) return Number(value.integerValue)
  if ('doubleValue' in value) return value.doubleValue
  if ('timestampValue' in value) return value.timestampValue
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decode)
  if ('mapValue' in value) return decodeFields(value.mapValue.fields || {})
  return null
}

function decodeFields(fields) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]))
}

async function queryCollection(collection, field, value) {
  const response = await fetch(`${API}:runQuery?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: collection }],
      where: { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: typeof value === 'boolean' ? { booleanValue: value } : { stringValue: value } } },
      limit: 1000
    } })
  })
  if (!response.ok) throw new Error(`Firestore read failed (${response.status})`)
  const rows = await response.json()
  return rows.filter((row) => row.document).map(({ document }) => ({
    ...decodeFields(document.fields || {}),
    id: document.name.split('/').pop()
  }))
}

function normalizeProduct(product) {
  return {
    ...product,
    id: product.id,
    title: product.title || '',
    imageUrl: product.imageUrl || product.image || '',
    brand: product.brand || product.brandName || '',
    dept: product.dept || product.categoryId || '',
    sub: product.sub || product.subCategoryId || '',
    price: Number(product.price) || 0,
    oldPrice: Number(product.oldPrice ?? product.compareAtPrice ?? product.price) || 0,
    rating: Number(product.rating) || 0,
    reviews: Number(product.reviews) || 0,
    emoji: product.emoji || '🛍️',
    tone: product.tone || 'slate',
    express: Boolean(product.express),
    sold: Number(product.sold) || 0,
    stock: Number(product.stock) || 0,
    seller: product.seller || product.sellerName || (product.storeId ? 'متجر سوقنا' : 'كتالوج سوقنا'),
    sku: product.sku || product.id
  }
}

export function CatalogProvider({ children }) {
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    if (!configured) return undefined
    let cancelled = false
    async function sync() {
      try {
        const [products, departments] = await Promise.all([
          queryCollection('products', 'status', 'published'),
          queryCollection('categories', 'enabled', true)
        ])
        if (cancelled) return
        const normalized = products.map(normalizeProduct)
        const byParent = new Map()
        departments.forEach((item) => {
          const parent = item.parent || ''
          const children = byParent.get(parent) || []
          children.push(item)
          byParent.set(parent, children)
        })
        const sorted = (items = []) => [...items].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
        const orderedDepartments = sorted(departments.filter((item) => item.slug && item.name && (!item.parent || item.level === 1)))
          .map((root) => ({
            ...root,
            emoji: root.emoji || root.icon || '📦',
            subs: sorted((byParent.get(root.slug) || []).filter((item) => item.level === 2 || !item.level))
              .map((sub) => ({
                ...sub,
                emoji: sub.emoji || sub.icon || '📦',
                children: sorted((byParent.get(sub.slug) || []).filter((item) => item.level === 3)).map((leaf) => leaf.name)
              }))
          }))
        setLiveCatalog({ products: normalized, departments: orderedDepartments })
        setRevision((value) => value + 1)
      } catch (error) {
        // Keep the bundled demo catalog usable if Firebase is unreachable or not yet populated.
        console.warn('Souqna catalog sync unavailable; using bundled catalog.', error)
      }
    }
    sync()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') sync()
    }, 30000)
    return () => { cancelled = true; window.clearInterval(timer) }
  }, [])

  return <CatalogContext.Provider value={revision}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  return useContext(CatalogContext)
}
