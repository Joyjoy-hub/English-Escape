import type { CSSProperties } from 'react'

import { countryMapPins } from '../../data/countryMap'
import { missions } from '../../data/missions'
import './PassportSelect.css'

/** 여권 도장 모양 — 도시, 색, 모양, 기울기는 여기에서 수정합니다. 순서가 곧 표시 순서입니다. */
const STAMPS = [
  { id: 'new-zealand', code: 'NZ', city: 'AUCKLAND', ink: '#7a2f23', shape: 'round', tilt: -7 },
  { id: 'australia', code: 'AU', city: 'SYDNEY', ink: '#1f4e79', shape: 'box', tilt: 4 },
  { id: 'united-states', code: 'US', city: 'NEW YORK', ink: '#2f5d3a', shape: 'oval', tilt: -3 },
  { id: 'united-kingdom', code: 'UK', city: 'LONDON', ink: '#63356b', shape: 'box', tilt: -5 },
  { id: 'canada', code: 'CA', city: 'VANCOUVER', ink: '#7d4711', shape: 'round', tilt: 6 },
  { id: 'ireland', code: 'IE', city: 'DUBLIN', ink: '#1c5c57', shape: 'oval', tilt: 2 },
  { id: 'singapore', code: 'SG', city: 'SINGAPORE', ink: '#8a2448', shape: 'box', tilt: -3 },
]

const countryName = (id: string) => countryMapPins.find((item) => item.id === id)?.en ?? id
const isOpen = (id: string) => missions.some((mission) => mission.country.id === id)

type PassportSelectProps = {
  selectedId: string
  onSelect: (countryId: string) => void
  onConfirm: (countryId: string) => void
}

export function PassportSelect({ selectedId, onSelect, onConfirm }: PassportSelectProps) {
  const stamp = STAMPS.find((item) => item.id === selectedId) ?? STAMPS[0]
  const pin = countryMapPins.find((item) => item.id === stamp.id)
  const open = isOpen(stamp.id)

  return (
    <main className="passport-screen">
      <div className="passport-cover">
        <div className="passport-book">
          <section className="passport-page passport-page--left">
            <header className="passport-head">
              <p className="passport-brand">English Escape</p>
              <h1>Where is your first stamp?</h1>
              <p className="passport-guide">Tap a stamp to choose your destination</p>
            </header>
            <div className="passport-stamps" role="group" aria-label="Choose a country">
              {STAMPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`passport-stamp passport-stamp--${item.shape}${item.id === stamp.id ? ' is-selected' : ''}`}
                  style={{ '--ink': item.ink, '--tilt': `${item.tilt}deg` } as CSSProperties}
                  aria-pressed={item.id === stamp.id}
                  aria-label={countryName(item.id)}
                  onClick={() => onSelect(item.id)}
                >
                  <span className="passport-stamp-inner">
                    <span className="passport-stamp-city">{item.city}</span>
                    <span className="passport-stamp-code">{item.code}</span>
                    <span className="passport-stamp-name">{countryName(item.id)}</span>
                    <span className="passport-stamp-status">{isOpen(item.id) ? 'Mission open' : 'Coming soon'}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="passport-page passport-page--right" aria-live="polite">
            <div className="passport-visa">
              <span>VISA</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0v5l-8 5v2l8-2.5V19l-2 1.5V22l3.500-1 3.500 1v-1.500L13 19v-6z" />
              </svg>
              <span>{pin?.en}</span>
            </div>
            <div className="passport-photo">
              <img src={pin?.landmark} alt={`View of ${countryName(stamp.id)}`} />
              <span className="passport-tape passport-tape--left" aria-hidden="true" />
              <span className="passport-tape passport-tape--right" aria-hidden="true" />
              <span className="passport-seal" aria-hidden="true">
                <small>{open ? 'ARRIVAL' : 'COMING'}</small>
                <b>{stamp.code}</b>
                <span>{open ? 'OPEN' : 'SOON'}</span>
              </span>
            </div>
            <div className="passport-info">
              <h2>{countryName(stamp.id)}</h2>
              <p>{pin?.blurb}</p>
            </div>
            <button type="button" className="passport-cta" onClick={() => onConfirm(stamp.id)}>
              {open ? 'Get your arrival stamp →' : 'Explore places'}
            </button>
            <p className="passport-mrz" aria-hidden="true">
              {`P<ENGESC<<${(pin?.en ?? '').toUpperCase().replaceAll(' ', '<')}${'<'.repeat(30)}`}
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}
