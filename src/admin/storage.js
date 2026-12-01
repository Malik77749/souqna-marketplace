import { getDownloadURL, ref, uploadBytesResumable } from '@firebase/storage'
import { storage, storageReady } from './firebase.js'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])

export function uploadProductImage(file, productId, onProgress = () => {}) {
  if (!storageReady || !storage) throw new Error('رفع الصور متوقف حتى إنشاء Firebase Storage ونشر قواعد التخزين المقيدة بالمدير.')
  if (!productId) throw new Error('احفظ المنتج أولاً قبل رفع صورته.')
  if (!ALLOWED_TYPES.has(file?.type)) throw new Error('الصيغ المسموحة: JPG وPNG وWebP وAVIF.')
  if (file.size > MAX_IMAGE_SIZE) throw new Error('الحد الأقصى لحجم الصورة 5 ميجابايت.')
  if (!file.size) throw new Error('ملف الصورة فارغ.')

  const safeId = productId.replace(/[^a-zA-Z0-9_-]/g, '_')
  const objectRef = ref(storage, `products/${safeId}/${crypto.randomUUID()}`)
  const task = uploadBytesResumable(objectRef, file, { contentType: file.type })

  return new Promise((resolve, reject) => {
    task.on('state_changed', (snapshot) => {
      onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100))
    }, reject, async () => {
      try { resolve(await getDownloadURL(task.snapshot.ref)) }
      catch (error) { reject(error) }
    })
  })
}
