import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../data/supabaseClient'

const defaultAuth = {
  enabled: false,
  session: null,
  user: null,
  loading: false,
  signInWithEmail: async () => {
    throw new Error('Supabase is not configured (missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)')
  },
  signOut: async () => {},
}

const AuthContext = createContext(defaultAuth)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signInWithEmail(email) {
    if (!isSupabaseConfigured) return defaultAuth.signInWithEmail()
    const { error } = await supabase.auth.signInWithOtp({ email })
    if (error) throw error
    return undefined
  }

  async function signOut() {
    if (!isSupabaseConfigured) return
    await supabase.auth.signOut()
  }

  const value = {
    enabled: isSupabaseConfigured,
    session,
    user: session?.user ?? null,
    loading,
    signInWithEmail,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
