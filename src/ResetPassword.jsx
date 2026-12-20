import { lazy, Suspense, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Eye, EyeOff, Lock } from 'lucide-react'
import { supabase } from './supabase.js'
import ErrorBoundary from './components/ui/ErrorBoundary.jsx'
import { canUseWebGL } from './utils/formatters.js'
import './Auth.css'

const VibeScene3D = lazy(() => import('./components/three/VibeScene3D.jsx'))

// Shown after the user clicks the "reset password" link in their email.
function ResetPassword({ onDone }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [webgl] = useState(() => canUseWebGL())

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setIsError(false)

    if (password !== confirm) {
      setIsError(true)
      setMessage('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      onDone()
    } catch (error) {
      setIsError(true)
      setMessage(error?.message || 'Could not update your password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page reset-page">
      <div className="auth-ambient" aria-hidden="true" />
      {webgl && (
        <div className="auth-scene-layer">
          <ErrorBoundary fallback={null} silent>
            <Suspense fallback={null}>
              <VibeScene3D dark subtle />
            </Suspense>
          </ErrorBoundary>
        </div>
      )}

      <section className="auth-panel">
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <form onSubmit={handleSubmit}>
            <div className="auth-mobile-brand" style={{ display: 'inline-flex', marginBottom: 18 }}>
              <span className="brand-mark">
                a<span className="brand-heart">♥</span>b
              </span>
              <span className="brand-name">
                vibe<span className="dot">.</span>
              </span>
            </div>

            <span className="auth-kicker">ALMOST THERE</span>
            <h2>Choose a new password.</h2>
            <p className="auth-subtitle">Make it something secure and uniquely yours.</p>

            <label className="auth-field">
              <span className="auth-field-label">New password</span>
              <span className="auth-input-wrap">
                <span className="auth-input-icon"><Lock size={16} /></span>
                <input
                  className="has-toggle"
                  type={showPass ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </label>

            <label className="auth-field">
              <span className="auth-field-label">Confirm password</span>
              <span className="auth-input-wrap">
                <span className="auth-input-icon"><Lock size={16} /></span>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Type it again"
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                  required
                />
              </span>
            </label>

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? (
                'One moment…'
              ) : (
                <>
                  Save password <ArrowUpRight size={17} />
                </>
              )}
            </button>

            {message && (
              <p className={`auth-message ${isError ? 'is-error' : ''}`} role="status">
                {message}
              </p>
            )}
          </form>
        </motion.div>
      </section>
    </main>
  )
}

export default ResetPassword
