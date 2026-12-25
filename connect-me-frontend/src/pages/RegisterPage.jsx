import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import styles from './Auth.module.css'
import BrandHero from '../components/BrandHero'
import useAuthStore from '../store/useAuthStore'

function PersonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M2 7l10 7 10-7" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 018 0v4" />
    </svg>
  )
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const registerAction = useAuthStore((s) => s.registerAction)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('모든 항목을 입력해주세요.')
      return false
    }
    if (password.length < 8) {
      setError('비밀번호는 8자 이상이어야 합니다.')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!validate()) return

    setLoading(true)
    try {
      await registerAction({ name, email, password })
      navigate('/login')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <BrandHero subtitle="Create your account" compact />

      <div className={styles.content}>
        <form onSubmit={handleSubmit} noValidate>
          <label className={styles.fieldLabel} htmlFor="name">Name</label>
          <div className={styles.inputWrap}>
            <span className={styles.inputIcon}><PersonIcon /></span>
            <input
              id="name"
              type="text"
              className={styles.input}
              placeholder="이름을 입력하세요"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </div>

          <label className={styles.fieldLabel} htmlFor="email">Email</label>
          <div className={styles.inputWrap}>
            <span className={styles.inputIcon}><MailIcon /></span>
            <input
              id="email"
              type="email"
              className={styles.input}
              placeholder="이메일을 입력하세요"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <label className={styles.fieldLabel} htmlFor="password">Password</label>
          <div className={styles.inputWrap}>
            <span className={styles.inputIcon}><LockIcon /></span>
            <input
              id="password"
              type="password"
              className={styles.input}
              placeholder="비밀번호 8자 이상"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          {error && <p className={styles.errorText} role="alert">{error}</p>}

          <button type="submit" className={styles.btnPrimary} disabled={loading}>
            {loading ? 'Loading...' : 'Create Account'}
          </button>
        </form>

        <p className={styles.signupText}>
          Already have an account?{' '}
          <Link to="/login" className={styles.link}>Sign in</Link>
        </p>

        <p className={styles.footerText}>
          By continuing, you agree to our{' '}
          <a href="/terms" className={styles.footerLink}>Terms of Service</a>
          {' '}and{' '}
          <a href="/privacy" className={styles.footerLink}>Privacy Policy</a>
        </p>
      </div>
    </div>
  )
}