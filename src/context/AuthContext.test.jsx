import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AuthProvider, useAuth } from './AuthContext'

// No VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set in the test env, so
// Supabase is never configured here — these tests cover the disabled path.

describe('useAuth', () => {
  it('returns a disabled default when used outside an AuthProvider', () => {
    const { result } = renderHook(() => useAuth())
    expect(result.current.enabled).toBe(false)
    expect(result.current.user).toBeNull()
  })

  it('reports disabled and signed-out when Supabase is not configured', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    })
    expect(result.current.enabled).toBe(false)
    expect(result.current.loading).toBe(false)
    expect(result.current.session).toBeNull()
    expect(result.current.user).toBeNull()
  })

  it('rejects sign-in attempts when Supabase is not configured', async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    })
    await expect(
      act(() => result.current.signInWithEmail('me@example.com')),
    ).rejects.toThrow('Supabase is not configured')
  })
})
