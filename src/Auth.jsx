import { useState } from 'react'
import { supabase } from './supabase.js'
import './Auth.css'

function Auth() {
  const [mode, setMode] = useState('signup')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
const [otpSent, setOtpSent] = useState(false)
const [loginMethod, setLoginMethod] = useState('password')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
   const handlePasswordLogin = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) throw error
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name,
              username,
            },
          },
        })

        if (error) throw error

        setMessage('You’re in! Check your email if confirmation is required.')
      } else {
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            shouldCreateUser: false,
          },
        })

        if (error) throw error

        setOtpSent(true)
        setMessage('We sent a 6-digit code to your email ❤️')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otp.trim(),
        type: 'email',
      })

      if (error) throw error
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }
  return (
  <main className="auth-page"><section className="auth-story"><a href="#welcome" className="auth-brand"><span className="brand-mark">a<span>♥</span>b</span><span className="brand-name">vibe<span>.</span></span></a><div className="auth-art"><span className="auth-art-ring ring-a"/><span className="auth-art-ring ring-b"/><span className="auth-art-sun">✳</span><span className="auth-spark spark-a">✦</span><span className="auth-spark spark-b">✧</span><div className="auth-art-note">life looks<br />good from here.</div></div><div className="auth-story-copy"><span className="eyebrow">A LITTLE MORE PRESENT</span><h1>Make room<br />for <em>good things.</em></h1><p>A home for the little moments, the big feelings, and all the people in between.</p><span className="auth-story-foot">YOUR WORLD. YOUR PEOPLE. YOUR VIBE.</span></div></section><section className="auth-panel"><form
  className="auth-form"
  onSubmit={
  mode === 'signup'
    ? handleSubmit
    : loginMethod === 'password'
      ? handlePasswordLogin
      : otpSent
        ? handleVerifyOtp
        : handleSubmit
}
><div className="auth-mobile-brand"><span className="brand-mark">a<span>♥</span>b</span><span className="brand-name">vibe<span>.</span></span></div><span className="section-kicker">{mode === 'signup' ? 'COME ON IN' : 'GOOD TO SEE YOU'}</span><h2>{mode === 'signup' ? 'Your people are here.' : 'Welcome back.'}</h2><p className="auth-subtitle">{mode === 'signup' ? 'Create your little corner of the internet.' : 'Pick up right where you left off.'}</p>{mode === 'signup' && <><label>Your name<input placeholder="e.g. Alex Morgan" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required /></label><label>Choose a username<input placeholder="e.g. alexm" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required /></label></>}<label>Email address<input type="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>{mode === 'login' && (
  <div className="login-method-options">
    <button
      type="button"
      className={loginMethod === 'password' ? 'active' : ''}
      onClick={() => {
        setLoginMethod('password')
        setOtpSent(false)
        setOtp('')
        setMessage('')
      }}
    >
      Password
    </button>

    <button
      type="button"
      className={loginMethod === 'otp' ? 'active' : ''}
      onClick={() => {
        setLoginMethod('otp')
        setOtpSent(false)
        setOtp('')
        setMessage('')
      }}
    >
      Email OTP
    </button>
  </div>
)}{mode === 'signup' || (mode === 'login' && loginMethod === 'password') ? (
  <label>
    Password
    <input
      type="password"
      placeholder="At least 6 characters"
      value={password}
      onChange={(event) => setPassword(event.target.value)}
      minLength={6}
      autoComplete="current-password"
      required
    />
  </label>
) : otpSent ? (
  <label>
    Enter 6-digit OTP
    <input
      type="text"
      placeholder="123456"
      value={otp}
      onChange={(event) => setOtp(event.target.value)}
      maxLength={6}
      inputMode="numeric"
      required
    />
  </label>
) : null}
  <button className="auth-submit" type="submit" disabled={loading}>
  {loading
    ? 'One moment…'
    : mode === 'signup'
      ? <>Create your account <span>↗</span></>
      : loginMethod === 'password'
        ? <>Sign in <span>↗</span></>
        : otpSent
          ? <>Verify OTP <span>↗</span></>
          : <>Send OTP <span>↗</span></>}
</button>

{message && (
  <p className="auth-message" role="status">{message}</p>
)}

<p className="auth-switch">
  {mode === 'signup'
    ? 'Already have a little corner here?'
    : 'New around here?'}
  <button
    type="button"
    onClick={() => {
      setMode(mode === 'signup' ? 'login' : 'signup')
      setOtpSent(false)
      setOtp('')
      setLoginMethod('password')
      setMessage('')
    }}
  >
    {mode === 'signup' ? 'Sign in' : 'Create an account'}
  </button>
</p>

<div className="auth-divider">
  <span />A GOOD PLACE TO BE<span />
</div>

<div className="auth-privacy">
  By joining, you agree to keep this corner kind. <span>♡</span>
</div>
</form>
</section>
</main>
  )
}

export default Auth