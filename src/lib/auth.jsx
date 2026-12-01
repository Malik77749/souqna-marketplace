import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, signOut, updateProfile } from 'firebase/auth'
import { auth } from './firebase.js'
import { ensureUser, getUserRole } from './db.js'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setLoading(true)
      try {
        if (!u) {
          setUser(null); setProfile(null); setRole(null)
        } else {
          setUser(u)
          const p = await ensureUser(u)
          setProfile(p)
          setRole(await getUserRole(u.uid))
        }
      } catch (e) {
        setError(e?.message || 'خطأ في تحميل الحساب')
      } finally {
        setLoading(false)
      }
    })
    return unsub
  }, [])

  const value = useMemo(() => ({
    user, profile, role, loading, error,
    isAdmin: role === 'admin',
    isMerchant: role === 'merchant' || role === 'admin',
    signedIn: !!user,
    refreshRole: async () => user && setRole(await getUserRole(user.uid)),
    rename: async (name) => {
      if (!user) return
      await updateProfile(user, { displayName: name })
      setProfile((p) => ({ ...p, name }))
    },
    logout: () => signOut(auth)
  }), [user, profile, role, loading, error])

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const c = useContext(AuthCtx)
  if (!c) throw new Error('useAuth must be used inside AuthProvider')
  return c
}
