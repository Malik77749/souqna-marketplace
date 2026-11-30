import { initializeApp } from '@firebase/app'
import { getAuth } from '@firebase/auth'
import { getStorage } from '@firebase/storage'

export const dbConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET
}

export const missingFirebaseConfig = ['apiKey', 'authDomain', 'projectId', 'appId']
  .filter((key) => !dbConfig[key])
export const firebaseReady = missingFirebaseConfig.length === 0

const app = firebaseReady ? initializeApp(dbConfig, 'souqna-admin') : null
export const auth = app ? getAuth(app) : null
export const storageReady = Boolean(app && dbConfig.storageBucket && import.meta.env.VITE_FIREBASE_STORAGE_ENABLED === 'true')
export const storage = storageReady ? getStorage(app) : null
