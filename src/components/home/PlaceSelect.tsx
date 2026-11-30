import { useState, type CSSProperties } from 'react'

import type { Destination } from '../../types/mission'
import './PassportSelect.css'
import './PlaceSelect.css'

/** 장소 도장 — 이름, 색, 기울기, 설명, 문화 팁, 아이콘, 사진은 여기에서 수정합니다. 순서가 곧 표시 순서입니다. */
const PLACES = [
  { id: 'airport', name: 'Airport', ink: '#7a2f23', tilt: -2, blurb: 'Arrive, clear immigration and find your way out.', tip: 'Declare any food, plants or hiking gear when you arrive.', photo: '/images/airport-bg.jpg', icon: 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z' },
  { id: 'lodging', name: 'Accommodation', ink: '#2f5d3a', tilt: 1, blurb: 'Check in and settle into your room.', tip: 'Many Kiwis take their shoes off at home. Check at the door!', photo: null, icon: 'M3 5v14M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6M7 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4' },
  { id: 'school', name: 'School', ink: '#1f4e79', tilt: 1.5, blurb: 'Join a class and talk around campus.', tip: 'Most high school students in New Zealand wear a uniform.', photo: null, icon: 'M2 9l10-5 10 5-10 5zM6 11.5V16c3 3 9 3 12 0v-4.5M22 9v6' },
  { id: 'restaurant', name: 'Restaurant', ink: '#63356b', tilt: -1.5, blurb: 'Order a meal and chat with the staff.', tip: 'Tipping is not expected in New Zealand.', photo: null, icon: 'M5 3v5a3 3 0 0 0 6 0V3M8 3v18M18 21V3c-3 2-4 6-3 11h3' },
  { id: 'cafe', name: 'Cafe', ink: '#7d4711', tilt: -1, blurb: 'Order your coffee just the way you like it.', tip: 'The flat white is a Kiwi café favourite.', photo: null, icon: 'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3' },
  { id: 'mart', name: 'Market', ink: '#1c5c57', tilt: 2, blurb: 'Shop for groceries and ask for items.', tip: 'Bring your own bag. Single-use shopping bags are banned.', photo: null, icon: 'M3 4h2l2.5 11h10l2.5-8H6M9 20h.01M17 20h.01' },
  { id: 'hospital', name: 'Hospital', ink: '#8a2448', tilt: 1.5, blurb: 'Describe symptoms and see a doctor.', tip: 'In an emergency, call 111.', photo: null, icon: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z' },
  { id: 'bank', name: 'Bank', ink: '#44506b', tilt: -2, blurb: 'Open an account and exchange money.', tip: 'Look for the kiwi bird on the one-dollar coin!', photo: null, icon: 'M3 9l9-5 9 5zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18' },
]

/** 키위새가 건네는 나라별 인사말. 키는 나라의 영어 이름입니다. */
const GREETINGS: Record<string, string> = {
  'New Zealand': 'Kia ora!',
  Australia: 'G’day!',
  'United States': 'Howdy!',
  'United Kingdom': 'Hiya!',
  Canada: 'Hello! Bonjour!',
  Ireland: 'Dia dhuit!',
  Singapore: 'Hello lah!',
}

/** 문화 팁 옆의 작은 키위새 그림 */
function KiwiBird() {
  return (
    <svg className="visa-kiwi" viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="58" rx="20" ry="3.5" fill="rgba(80,50,20,0.18)" />
      <path d="M24 47v9m-4 0h8M38 47v9m-4 0h8" stroke="#c98a3d" strokeWidth="3" strokeLinecap="round" fill="none" />
      <ellipse cx="27" cy="33" rx="21" ry="17" fill="#8a5a36" />
      <circle cx="40" cy="23" r="12" fill="#9c6a42" />
      <path d="M49 26Q58 31 62 45Q53 38 46 32Z" fill="#e3b071" />
      <circle cx="43" cy="20" r="2.6" fill="#2b1b10" />
      <circle cx="44" cy="19" r="0.9" fill="#fff" />
      <ellipse cx="39" cy="27" rx="3.2" ry="2" fill="#e58b7b" />
      <path d="M13 31q5 7 14 6M15 39q5 5 12 4" stroke="#6d4426" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  )
}

type PlaceSelectProps = {
  countryName: string
  places: Destination[]
  isOpen: (placeId: string) => boolean
  onBack: () => void
  onConfirm: (place: Destination) => void
}

export function PlaceSelect({ countryName, places, isOpen, onBack, onConfirm }: PlaceSelectProps) {
  const [selectedId, setSelectedId] = useState(() => places.find((item) => isOpen(item.id))?.id ?? PLACES[0].id)
  const index = Math.max(0, PLACES.findIndex((item) => item.id === selectedId))
  const current = PLACES[index]
  const destination = places.find((item) => item.id === current.id)
  const open = isOpen(current.id)

  return (
    <main className="passport-screen place-select">
      <div className="passport-cover">
        <div className="passport-book">
          <section className="passport-page passport-page--left">
            <div className="visa-top">
              <button type="button" className="visa-back" aria-label="Back to countries" onClick={onBack}>
                ←
              </button>
              <p className="passport-brand">{countryName}</p>
              <span className="visa-back-spacer" />
            </div>
            <header className="passport-head">
              <h1>Where to next?</h1>
            </header>
            <div className="visa-grid" role="group" aria-label="Choose a place">
              {PLACES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`visa-stamp${item.id === current.id ? ' is-selected' : ''}`}
                  style={{ '--ink': item.ink, '--tilt': `${item.tilt}deg` } as CSSProperties}
                  aria-pressed={item.id === current.id}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="visa-stamp-inner">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={item.icon} />
                    </svg>
                    <span className="visa-stamp-copy">
                      <span className={`visa-stamp-name${item.name.length > 10 ? ' is-long' : ''}`}>{item.name}</span>
                      <span className="visa-stamp-status">{isOpen(item.id) ? 'Mission open' : 'Coming soon'}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="passport-page passport-page--right" aria-live="polite">
            <div className="passport-visa">
              <span>Destination</span>
              <span>No. {String(index + 1).padStart(2, '0')}</span>
            </div>
            <div className="passport-photo">
              {open && current.photo ? (
                <img src={current.photo} alt={`${current.name} view`} />
              ) : (
                <div className="visa-nophoto">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={current.icon} />
                  </svg>
                  <span>Photo coming soon</span>
                </div>
              )}
              <span className="passport-tape passport-tape--left" aria-hidden="true" />
              <span className="passport-tape passport-tape--right" aria-hidden="true" />
            </div>
            <div className="passport-info">
              <h2>{current.name}</h2>
              <p>{current.blurb}</p>
            </div>
            <div className="visa-tip">
              <KiwiBird />
              <strong className="visa-greeting">{GREETINGS[countryName] ?? 'Hello!'}</strong>
              <div>
                <span>Kiwi tip</span>
                <p>{countryName === 'New Zealand' ? current.tip : 'Culture tips for this country are coming soon!'}</p>
              </div>
            </div>
            <button
              type="button"
              className="passport-cta"
              disabled={!open || !destination}
              onClick={() => destination && onConfirm(destination)}
            >
              {open ? 'Start mission →' : 'Coming soon'}
            </button>
          </section>
        </div>
      </div>
    </main>
  )
}
