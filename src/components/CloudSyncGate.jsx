import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'

export default function CloudSyncGate({ children }) {
  const { enabled, user, loading, signInWithEmail, signOut } = useAuth()
  const { syncState } = useData()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [dismissed, setDismissed] = useState(false)

  if (!enabled || loading) return children

  if (user) {
    return (
      <>
        <div className="container sync-banner">
          <span>
            Synced as <strong>{user.email}</strong>
            {syncState === 'syncing' && ' · saving…'}
            {syncState === 'error' && ' · sync failed, will retry'}
          </span>
          <button type="button" className="btn btn-sm" onClick={signOut}>
            Sign out
          </button>
        </div>
        {children}
      </>
    )
  }

  if (dismissed) return children

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await signInWithEmail(email)
      setSent(true)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container page sync-gate">
      <h1>Sync across your laptops</h1>
      <p className="lead">
        Sign in with your email to back this up to the cloud and pick it up on another machine.
        No password needed — you'll get a one-time link.
      </p>

      {sent ? (
        <p>Check <strong>{email}</strong> for a sign-in link.</p>
      ) : (
        <form className="add-form" onSubmit={handleSubmit}>
          <label className="field grow">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <button type="submit" className="btn btn-primary">
            Send sign-in link
          </button>
        </form>
      )}

      {error && <p className="error">{error}</p>}

      <button type="button" className="btn btn-sm" onClick={() => setDismissed(true)}>
        Continue without sync on this device
      </button>
    </div>
  )
}
