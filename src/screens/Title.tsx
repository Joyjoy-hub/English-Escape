import { Link, useNavigate } from 'react-router'

import { useAuthStore } from '../store/authStore'
import './Title.css'

export function Title() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const ready = useAuthStore((state) => state.ready)

  return (
    <main className="title-screen">
      <img className="title-bg" src="/title-opening.jpg" alt="" />
      <div className="title-veil" />
      <div className="title-auth-corner">
        {ready && user ? (
          <span className="title-auth-email" title={user.email ?? ''}>
            {user.email}
          </span>
        ) : null}
        <Link className="title-auth-link" to="/auth">
          계정
        </Link>
      </div>
      <div className="title-main">
        <header className="title-plaque">
          <div className="title-plaque-inner">
            <p className="title-kicker">여행의 문을 여는 영어</p>
            <h1>English Escape</h1>
            <span className="title-rule" aria-hidden="true" />
            <p className="title-slogan">영어로 탈출하라!</p>
          </div>
        </header>
        <div className="title-actions">
          <button type="button" onClick={() => navigate('/home')}>
            Start
          </button>
        </div>
      </div>
    </main>
  )
}
