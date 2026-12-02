import { Link, useNavigate } from 'react-router'

import { useAuthStore } from '../store/authStore'
import './Title.css'

export function Title() {
  const navigate = useNavigate()
  const loggedIn = useAuthStore((state) => state.ready && state.user !== null)

  return (
    <main className="title-screen">
      <img className="title-bg" src="/images/opening-bg.jpg" alt="English Escape" />
      <div className="title-topbar">
        <Link
          className="title-settings"
          to="/auth"
          aria-label={loggedIn ? '계정 및 설정 (로그인 중)' : '계정 및 설정'}
          title={loggedIn ? '로그인 중' : undefined}
        >
          <svg
            className="title-settings-icon"
            viewBox="0 0 24 24"
            width={19}
            height={19}
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.07 7.07 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 1h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.58.22-1.13.52-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.02a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.14.24.43.34.69.22l2.39-.96c.5.42 1.05.72 1.63.94l.36 2.54c.05.28.27.48.49.48h3.8c.22 0 .44-.2.49-.48l.36-2.54c.58-.22 1.13-.52 1.63-.94l2.39.96c.26.12.55.02.69-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z"
            />
          </svg>
          {loggedIn ? <span className="title-login-dot" aria-hidden="true" /> : null}
        </Link>
      </div>
      {/* 배경 그림과 같은 비율의 틀. 안의 위치는 1256×715 기준 */}
      <div className="title-art">
        <div className="title-shade" aria-hidden="true" />
        <p className="title-tagline">A WORLD OF ADVENTURE AWAITS</p>
        <div className="title-divider" aria-hidden="true">
          <span />
          <i />
          <span />
        </div>
        <p className="title-motto">Your journey. Your challenge.</p>
        <button type="button" className="start" onClick={() => navigate('/home')}>
          START YOUR JOURNEY
          <svg className="start-plane" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"
            />
          </svg>
        </button>
      </div>
    </main>
  )
}