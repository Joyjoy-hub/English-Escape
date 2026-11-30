import { Link, useNavigate } from 'react-router'

import { useAuthStore } from '../store/authStore'
import './Title.css'

export function Title() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const ready = useAuthStore((state) => state.ready)

  return (
    <main className="title-screen">
      <img
        className="title-bg"
        src="/images/background.jpg"
        alt="English Escape — A world of adventure awaits. Your journey. Your challenge."
      />
      <div className="title-topbar">
        {ready && user ? (
          <span className="title-auth-email" title={user.email ?? ''}>
            {user.email}
          </span>
        ) : null}
        <Link className="title-settings" to="/auth" aria-label="계정 및 설정">
          <svg
            className="title-settings-icon"
            viewBox="0 0 24 24"
            width={22}
            height={22}
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.07 7.07 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 1h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.58.22-1.13.52-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.02a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.14.24.43.34.69.22l2.39-.96c.5.42 1.05.72 1.63.94l.36 2.54c.05.28.27.48.49.48h3.8c.22 0 .44-.2.49-.48l.36-2.54c.58-.22 1.13-.52 1.63-.94l2.39.96c.26.12.55.02.69-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z"
            />
          </svg>
        </Link>
      </div>
      <button type="button" className="start" onClick={() => navigate('/home')}>
        <img
          className="start-art"
          src="/images/start-button@2x.png"
          srcSet="/images/start-button.png 396w, /images/start-button@2x.png 792w, /images/start-button@3x.png 1188w"
          sizes="(min-width: 768px) 620px, 46vw"
          width={792}
          height={156}
          alt="Start your journey"
          decoding="async"
        />
      </button>
    </main>
  )
}