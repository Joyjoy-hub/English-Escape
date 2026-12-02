import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { signInWithEmail, signOut, signUpWithEmail } from '../lib/authApi'
import { useAuthStore } from '../store/authStore'
import './AuthPage.css'

type AuthMode = 'login' | 'signup'

export function AuthPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const ready = useAuthStore((state) => state.ready)
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setPending(true)
    const trimmedEmail = email.trim()
    const result =
      mode === 'signup'
        ? await signUpWithEmail(trimmedEmail, password)
        : await signInWithEmail(trimmedEmail, password)
    setPending(false)
    setPassword('')

    if (!result.ok) {
      setError(result.message)
      return
    }

    if (result.needsEmailConfirmation) {
      setNotice('회원가입이 완료되었어요. 이메일로 보낸 인증 링크를 눌러 주세요. 인증 후 로그인할 수 있어요.')
      setMode('login')
      return
    }

    if (mode === 'login') {
      navigate('/')
    }
  }

  async function onLogout() {
    setPending(true)
    await signOut()
    setPending(false)
    setNotice(null)
    setError(null)
  }

  const displayEmail = user?.email ?? ''

  return (
    <main className="auth-screen">
      <Link className="auth-home" to="/" aria-label="오프닝으로" title="오프닝으로">
        <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 11.5 12 4l9 7.5M5.5 10v9.5h4.5v-5.5h4v5.5h4.5V10"
          />
        </svg>
      </Link>
      <div className="auth-card">
        <header className="auth-card-head">
          <p className="auth-kicker">English Escape</p>
          <h1>My Account</h1>
          <p className="auth-sub">계정</p>
        </header>
        <div className="auth-card-body">

      {ready && user ? (
        <section className="auth-session" aria-live="polite">
          <p className="auth-label">로그인 중</p>
          <p className="auth-user-email">{displayEmail}</p>
          {user.email_confirmed_at ? null : (
            <p className="auth-verify-hint" role="status">
              이메일 인증이 필요하면 받은 편지함의 링크를 확인해 주세요.
            </p>
          )}
          <button type="button" className="auth-submit" disabled={pending} onClick={onLogout}>
            로그아웃
          </button>
        </section>
      ) : (
        <>
          <div className="auth-tabs" role="tablist" aria-label="로그인 또는 회원가입">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'auth-tab is-active' : 'auth-tab'}
              onClick={() => {
                setMode('login')
                setError(null)
                setNotice(null)
              }}
            >
              로그인
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={mode === 'signup' ? 'auth-tab is-active' : 'auth-tab'}
              onClick={() => {
                setMode('signup')
                setError(null)
                setNotice(null)
              }}
            >
              회원가입
            </button>
          </div>

          {notice ? (
            <p className="auth-notice" role="status">
              {notice}
            </p>
          ) : null}
          {error ? (
            <p className="auth-error" role="alert">
              {error}
            </p>
          ) : null}

          <form className="auth-form" onSubmit={onSubmit}>
            <label className="auth-field">
              <span>이메일</span>
              <input
                type="email"
                name="email"
                autoComplete={mode === 'login' ? 'email' : 'email'}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label className="auth-field">
              <span>비밀번호</span>
              <input
                type="password"
                name="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <button type="submit" className="auth-submit" disabled={pending}>
              {pending ? '처리 중…' : mode === 'login' ? '로그인' : '회원가입'}
            </button>
          </form>

          {mode === 'signup' ? (
            <p className="auth-footnote">
              가입하면 인증 메일이 발송될 수 있어요. Supabase 대시보드에서 이메일 확인 설정을 켜 두었다면 링크를 눌러야
              로그인할 수 있어요.
            </p>
          ) : null}
        </>
      )}
        </div>
      </div>
    </main>
  )
}