export function productImagesOf(product) {
  if (!product) return []
  const candidates = [
    ...(Array.isArray(product.images) ? product.images : []),
    product.imageUrl,
    product.image
  ]
  const seen = new Set()
  return candidates
    .map((value) => typeof value === 'string' ? value.trim() : '')
    .filter((value) => {
      if (!value || seen.has(value)) return false
      seen.add(value)
      return true
    })
}

export function primaryProductImage(product) {
  return productImagesOf(product)[0] || ''
}
