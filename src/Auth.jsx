import { lazy, Suspense, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowUpRight,
  AtSign,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  Zap,
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from './supabase.js'
import TypewriterText from './ai/TypewriterText.jsx'
import ErrorBoundary from './components/ui/ErrorBoundary.jsx'
import { canUseWebGL } from './utils/formatters.js'
import './Auth.css'

const VibeScene3D = lazy(() => import('./components/three/VibeScene3D.jsx'))
const AuthOrb3D = lazy(() => import('./components/three/AuthOrb3D.jsx'))

const AUTH_PHRASES = [
  'a home for your little moments',
  'your people are waiting online',
  'share the vibe, feel the love',
]

function Auth() {
  const [mode, setMode] = useState('signup') // signup | login | forgot
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [loginMethod, setLoginMethod] = useState('password')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [webgl] = useState(() => canUseWebGL())

  const resetFlow = (nextMode) => {
    setMode(nextMode)
    setOtpSent(false)
    setOtp('')
    setLoginMethod('password')
    setMessage('')
    setIsError(false)
    setShowPassword(false)
  }

  
const run = async (task) => {
  if (!isSupabaseConfigured || !supabase) {
    setIsError(true)
    setMessage(
      'Supabase is not configured. Please check your environment variables.'
    )
    return
  }

  setLoading(true)
  setMessage('')
  setIsError(false)

  try {
    await task()
  } catch (error) {
    console.error('Authentication error:', error)

    setIsError(true)

    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      setMessage(
        'Unable to connect to Supabase. Check your internet connection, project URL and Supabase availability.'
      )
    } else {
      setMessage(
        error?.message || 'Something went wrong. Please try again.'
      )
    }
  } finally {
    setLoading(false)
  }
}


  const handlePasswordLogin = (event) => {
    event.preventDefault()
    run(async () => {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) throw error
    })
  }

  const handleSignup = (event) => {
    event.preventDefault()
    run(async () => {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: name.trim(), username: username.trim() },
        },
      })
      if (error) throw error
      if (data?.session) {
        setMessage('You’re in! Welcome to A❤️B Vibe.')
      } else {
        setOtpSent(true)
        setMessage('We sent a 6-digit verification code to your email. Enter it below to finish signup.')
      }
    })
  }

  const handleSendOtp = (event) => {
    event.preventDefault()
    run(async () => {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: false },
      })
      if (error) throw error
      setOtpSent(true)
      setMessage('We sent a 6-digit code to your email. Check your inbox!')
    })
  }

  const handleVerifySignupOtp = (event) => {
    event.preventDefault()
    run(async () => {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otp.trim(),
        type: 'signup',
      })
      if (error) throw error
      setMessage('Email verified! Welcome to A❤️B Vibe.')
    })
  }

  const handleVerifyOtp = (event) => {
    event.preventDefault()
    run(async () => {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otp.trim(),
        type: 'email',
      })
      if (error) throw error
    })
  }

  const handleForgot = (event) => {
    event.preventDefault()
    run(async () => {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin,
      })
      if (error) throw error
      setMessage('Reset link sent! Check your email inbox.')
    })
  }

  let onSubmit = mode === 'signup' ? (otpSent ? handleVerifySignupOtp : handleSignup) : handleSignup
  if (mode === 'forgot') onSubmit = handleForgot
  else if (mode === 'login') {
    if (loginMethod === 'password') onSubmit = handlePasswordLogin
    else onSubmit = otpSent ? handleVerifyOtp : handleSendOtp
  }

  const needsPassword = (mode === 'signup' && !otpSent) || (mode === 'login' && loginMethod === 'password')

  let submitLabel
  if (mode === 'signup') submitLabel = otpSent ? 'Verify email code' : 'Create your account'
  else if (mode === 'forgot') submitLabel = 'Send reset link'
  else if (loginMethod === 'password') submitLabel = 'Sign in'
  else submitLabel = otpSent ? 'Verify OTP' : 'Send OTP code'

  const kicker = { signup: 'COME ON IN', login: 'GOOD TO SEE YOU', forgot: 'RECOVERY' }[mode]
  const heading = {
    signup: 'Your people are here.',
    login: 'Welcome back.',
    forgot: 'Reset your password.',
  }[mode]
  const subtitle = {
    signup: 'Create your futuristic corner of the internet.',
    login: 'Pick up right where your vibe left off.',
    forgot: 'We’ll email you a secure link to choose a new one.',
  }[mode]

  return (
    <main className="auth-page">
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

      <section className="auth-story">
        <a href="#welcome" className="auth-brand">
          <span className="brand-mark">
            a<span className="brand-heart">♥</span>b
          </span>
          <span className="brand-name">
            vibe<span className="dot">.</span>
          </span>
        </a>

        <div className="auth-hero-stage">
          <motion.div
            className="auth-float-badge badge-1"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Zap size={14} /> Real-time presence &amp; calls
          </motion.div>

          {webgl ? (
            <ErrorBoundary fallback={<div className="auth-orb-fallback" />} silent>
              <Suspense fallback={<div className="auth-orb-fallback" />}>
                <AuthOrb3D />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <div className="auth-orb-fallback" />
          )}

          <motion.div
            className="auth-float-badge badge-2"
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Sparkles size={14} /> Stories, Reels &amp; DMs
          </motion.div>
        </div>

        <div className="auth-story-copy">
          <span className="auth-eyebrow">
            <span className="auth-eyebrow-dot" />
            <TypewriterText phrases={AUTH_PHRASES} />
          </span>
          <h1>
            Make room
            <br />
            for <em>good things.</em>
          </h1>
          <p>
            A next-generation space for the moments, reels, late-night messages, and everyone who makes your world glow.
          </p>
          <div className="auth-story-foot">
            <span>YOUR WORLD</span>
            <span>•</span>
            <span>YOUR PEOPLE</span>
            <span>•</span>
            <span>YOUR VIBE</span>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <form onSubmit={onSubmit}>
            <div className="auth-mobile-brand">
              <span className="brand-mark">
                a<span className="brand-heart">♥</span>b
              </span>
              <span className="brand-name">
                vibe<span className="dot">.</span>
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={mode + (otpSent ? '-otp' : '')}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
              >
                <span className="auth-kicker">{kicker}</span>
                <h2>{heading}</h2>
                <p className="auth-subtitle">{subtitle}</p>
              </motion.div>
            </AnimatePresence>

            {mode === 'signup' && !otpSent && (
              <>
                <label className="auth-field">
                  <span className="auth-field-label">Full name</span>
                  <span className="auth-input-wrap">
                    <span className="auth-input-icon"><User size={16} /></span>
                    <input
                      placeholder="e.g. Alex Morgan"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      required
                    />
                  </span>
                </label>
                <label className="auth-field">
                  <span className="auth-field-label">Username</span>
                  <span className="auth-input-wrap">
                    <span className="auth-input-icon"><AtSign size={16} /></span>
                    <input
                      placeholder="e.g. alexm"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      autoComplete="username"
                      required
                    />
                  </span>
                </label>
              </>
            )}

            <label className="auth-field">
              <span className="auth-field-label">Email address</span>
              <span className="auth-input-wrap">
                <span className="auth-input-icon"><Mail size={16} /></span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </span>
            </label>

            {mode === 'login' && (
              <div className="login-method-options" role="tablist" aria-label="Sign in method">
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginMethod === 'password'}
                  className={loginMethod === 'password' ? 'active' : ''}
                  onClick={() => {
                    setLoginMethod('password')
                    setOtpSent(false)
                    setOtp('')
                    setMessage('')
                    setIsError(false)
                  }}
                >
                  <Lock size={14} /> Password
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginMethod === 'otp'}
                  className={loginMethod === 'otp' ? 'active' : ''}
                  onClick={() => {
                    setLoginMethod('otp')
                    setOtpSent(false)
                    setOtp('')
                    setMessage('')
                    setIsError(false)
                  }}
                >
                  <KeyRound size={14} /> Email OTP
                </button>
              </div>
            )}

            {needsPassword && (
              <label className="auth-field">
                <span className="auth-field-label">Password</span>
                <span className="auth-input-wrap">
                  <span className="auth-input-icon"><Lock size={16} /></span>
                  <input
                    className="has-toggle"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={6}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </span>
              </label>
            )}

            {mode === 'login' && loginMethod === 'password' && (
              <div className="auth-link-row">
                <button type="button" className="auth-link" onClick={() => resetFlow('forgot')}>
                  Forgot password?
                </button>
              </div>
            )}

            {((mode === 'signup' && otpSent) || (mode === 'login' && loginMethod === 'otp' && otpSent)) && (
              <label className="auth-field">
                <span className="auth-field-label">6-digit verification code</span>
                <span className="auth-input-wrap">
                  <input
                    className="otp-input"
                    type="text"
                    placeholder="000000"
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                  />
                </span>
              </label>
            )}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? (
                'One moment…'
              ) : (
                <>
                  {submitLabel}
                  <ArrowUpRight size={17} />
                </>
              )}
            </button>

            <AnimatePresence>
              {message && (
                <motion.p
                  className={`auth-message ${isError ? 'is-error' : ''}`}
                  role="status"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {message}
                </motion.p>
              )}
            </AnimatePresence>

            <p className="auth-switch">
              {mode === 'signup'
                ? 'Already have an account?'
                : mode === 'forgot'
                  ? 'Remembered it?'
                  : 'New to A❤️B Vibe?'}
              <button
                type="button"
                onClick={() => resetFlow(mode === 'signup' || mode === 'forgot' ? 'login' : 'signup')}
              >
                {mode === 'signup' || mode === 'forgot' ? 'Sign in' : 'Create account'}
              </button>
            </p>

            <div className="auth-divider">
              <span />
              <ShieldCheck size={12} />
              ENCRYPTED &amp; PRIVATE
              <span />
            </div>

            <div className="auth-privacy">
              By joining, you agree to keep this space kind. <span>♥</span>
            </div>
          </form>
        </motion.div>
      </section>
    </main>
  )
}

export default Auth
