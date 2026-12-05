import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import { resolveMission } from '../data/missions/resolveMission'
import { speak, useStopSpeechOnLeave } from '../lib/tts/ttsClient'
import { useGameStore } from '../store/gameStore'
import { useProgressStore } from '../store/progressStore'
import { useReviewStore } from '../store/reviewStore'
import { starRating } from '../utils/scoring'
import './ResultPage.css'

type ResultTab = 'phrases' | 'words' | 'fix'

const TABS: { id: ResultTab; label: string; title: string; sub: string }[] = [
  { id: 'phrases', label: 'Phrases', title: 'Key phrases', sub: '이번 미션 핵심 표현' },
  { id: 'words', label: 'Words', title: 'New words', sub: '새로 배운 단어' },
  { id: 'fix', label: 'Fix it', title: 'Fix it', sub: '더 자연스럽게' },
]

function SpeakIcon({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" />
    </svg>
  )
}

export function ResultPage() {
  useStopSpeechOnLeave()
  const storedMission = useGameStore((state) => state.mission)
  const hintCount = useGameStore((state) => state.hintCount)
  const mistakes = useGameStore((state) => state.mistakes)
  const addReviewItems = useReviewStore((state) => state.addReviewItems)
  const completeMission = useProgressStore((state) => state.completeMission)
  const navigate = useNavigate()
  const mission = resolveMission(storedMission)
  const resultCopy = mission.result ?? { headline: 'You escaped the airport!', stampTop: 'AUCKLAND', stampBottom: 'ESCAPED' }
  const stars = starRating(hintCount, mistakes.length)
  const [reviewReady, setReviewReady] = useState(() => useReviewStore.persist.hasHydrated())
  const [tab, setTab] = useState<ResultTab>('phrases')
  const [seen, setSeen] = useState<ResultTab[]>(['phrases'])
  const [leaving, setLeaving] = useState(false)
  const leaveTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (useReviewStore.persist.hasHydrated()) {
      setReviewReady(true)
      return
    }
    return useReviewStore.persist.onFinishHydration(() => setReviewReady(true))
  }, [])

  useEffect(() => {
    if (!reviewReady) return
    addReviewItems(
      mistakes.map((mistake) => ({
        missionId: mission.id,
        mine: mistake.text,
        natural: mistake.naturalVersion,
      })),
    )
  }, [addReviewItems, mission.id, mistakes, reviewReady])

  // 결과 화면까지 오면 이 미션을 마친 것으로 기억해, 다음 장소(숙소 등)를 엽니다.
  useEffect(() => {
    completeMission(mission.id)
  }, [completeMission, mission.id])

  useEffect(() => () => window.clearTimeout(leaveTimer.current), [])

  const canClose = TABS.every((item) => seen.includes(item.id))
  const current = TABS.find((item) => item.id === tab) ?? TABS[0]

  function pickTab(next: ResultTab) {
    setTab(next)
    setSeen((list) => (list.includes(next) ? list : [...list, next]))
  }

  /** 세 탭을 다 본 뒤 X: 화면이 어두워졌다가 나라 선택 화면으로 */
  function closeResult() {
    if (leaving) return
    setLeaving(true)
    leaveTimer.current = window.setTimeout(() => navigate('/home'), 900)
  }

  return (
    <main className="rs-screen">
      <div className="rs-art">
        <div className="rs-head">
          <h1 className="rs-title">ESCAPE REPORT</h1>
          <div className="rs-tabs" role="tablist" aria-label="결과 보기">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={tab === item.id ? 'rs-tab is-on' : 'rs-tab'}
                onClick={() => pickTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rs-book">
          <div className="rs-pages">
            <section className="rs-left">
              <div className="rs-stamp">
                <span>{resultCopy.stampTop}</span>
                <b>good!</b>
                <span>{resultCopy.stampBottom}</span>
              </div>
              <p className="rs-escaped">{resultCopy.headline}</p>
              <p className="rs-stars" role="img" aria-label={`별 ${stars}개`}>
                {[1, 2, 3].map((value) => (
                  <svg key={value} viewBox="0 0 24 24" className={value <= stars ? 'is-on' : undefined} aria-hidden="true">
                    <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.4 1.3-6.6L2.5 9.4l6.6-.8z" />
                  </svg>
                ))}
              </p>
            </section>

            <section className="rs-right" role="tabpanel">
              <header className="rs-right-head">
                <h2>{current.title}</h2>
                <span>{current.sub}</span>
              </header>

              {tab === 'phrases' ? (
                <div className="rs-list">
                  {mission.expressions.map((item) => (
                    <div key={item.en} className="rs-row">
                      <div className="rs-row-copy">
                        <p className="rs-en">{item.en}</p>
                        <p className="rs-ko">{item.ko}</p>
                      </div>
                      <button type="button" className="rs-speak" aria-label={`발음 듣기: ${item.en}`} onClick={() => void speak('study', item.en)}>
                        <SpeakIcon size={20} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              {tab === 'words' ? (
                <div className="rs-words">
                  {mission.vocabulary.map((item) => (
                    <div key={item.word} className="rs-word">
                      <span className="rs-word-en">{item.word}</span>
                      <span className="rs-word-ko">{item.meaning}</span>
                      <button type="button" className="rs-speak rs-speak--small" aria-label={`발음 듣기: ${item.word}`} onClick={() => void speak('study', item.word)}>
                        <SpeakIcon size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              {tab === 'fix' ? (
                mistakes.length === 0 ? (
                  <p className="rs-perfect">
                    Perfect!
                    <span>완벽해요! 교정할 표현이 없어요</span>
                  </p>
                ) : (
                  <div className="rs-list rs-list--scroll">
                    {mistakes.map((mistake) => (
                      <div key={`${mistake.text}-${mistake.naturalVersion}`} className="rs-fix">
                        <p className="rs-fix-line rs-fix-line--said">
                          <span>You said</span>
                          <s>{mistake.text}</s>
                        </p>
                        <p className="rs-fix-line rs-fix-line--try">
                          <span>Try this</span>
                          <b>{mistake.naturalVersion}</b>
                        </p>
                      </div>
                    ))}
                  </div>
                )
              ) : null}
            </section>
          </div>
        </div>

        <div className="rs-actions">
          {canClose ? (
            <button type="button" className="rs-next" aria-label="다음으로: 나라 고르기" onClick={closeResult}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : null}
        </div>

        <div className={leaving ? 'rs-fade is-on' : 'rs-fade'} aria-hidden="true">
          Choose your country
        </div>
      </div>
    </main>
  )
}
