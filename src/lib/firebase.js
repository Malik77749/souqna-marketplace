import { initializeApp, getApps } from 'firebase/app'
import {
  getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence,
  signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut, onAuthStateChanged, updateProfile
} from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

/* Public web config — safe to ship in the browser (security comes from rules). */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FB_API_KEY || 'AIzaSyCh6ylc5TEoQ6nZ0Fb86taGtkazRW0xCaI',
  authDomain: 'souqna-a3cdd.firebaseapp.com',
  projectId: 'souqna-a3cdd',
  storageBucket: 'souqna-a3cdd.firebasestorage.app',
  messagingSenderId: '284178348424',
  appId: import.meta.env.VITE_FB_APP_ID || '1:284178348424:web:0e0fb1927d4831173ae23d'
}

export const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)

/* Storage is instantiated lazily: the free Spark plan has no default bucket
   in this project, so importing getStorage() eagerly would break the bundle. */
let _storage = null
export async function getStorageSafe() {
  try {
    const { getStorage } = await import('firebase/storage')
    _storage = _storage || getStorage(app)
    return _storage
  } catch (e) {
    return null
  }
}

setPersistence(auth, browserLocalPersistence).catch(() => {})

export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

export {
  signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut, onAuthStateChanged, updateProfile
}
