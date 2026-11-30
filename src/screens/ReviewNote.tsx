import { useAuthStore } from '../store/authStore'
import { useCloudSyncStore } from '../store/cloudSyncStore'
import { useReviewStore } from '../store/reviewStore'
import './ReviewNote.css'

function speakEnglish(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  window.speechSynthesis.speak(utterance)
}

export function ReviewNote() {
  const user = useAuthStore((state) => state.user)
  const authReady = useAuthStore((state) => state.ready)
  const reviewStatus = useCloudSyncStore((state) => state.reviewStatus)
  const reviewMessage = useCloudSyncStore((state) => state.reviewMessage)
  const items = useReviewStore((state) => state.items)
  const removeReviewItem = useReviewStore((state) => state.removeReviewItem)
  const notes = [...items].sort((left, right) => right.createdAt.localeCompare(left.createdAt))
  const showCloudHint = authReady && Boolean(user)
  const loading = showCloudHint && reviewStatus === 'loading'

  return (
    <main className="review-note">
      <p className="page-kicker">English Escape</p>
      <h1>복습 노트</h1>
      {loading ? <p className="review-sync-status">클라우드에서 복습 기록을 불러오는 중이에요…</p> : null}
      {reviewStatus === 'error' && reviewMessage ? (
        <p className="review-sync-error" role="alert">
          {reviewMessage}
        </p>
      ) : null}
      {!loading && notes.length === 0 ? (
        <p className="review-empty">
          {showCloudHint ? '아직 저장된 표현이 없어요. 미션을 클리어하면 여기에 쌓여요.' : '아직 저장된 표현이 없어요'}
        </p>
      ) : !loading ? (
        <ul className="review-list">
          {notes.map((item) => (
            <li key={item.id}>
              <article className="review-card">
                <p className="review-label">내가 쓴 표현</p>
                <p className="review-mine">{item.mine}</p>
                <p className="review-label">더 자연스러운 표현</p>
                <p className="review-natural">{item.natural}</p>
                <div className="review-actions">
                  <button type="button" onClick={() => speakEnglish(item.natural)}>
                    발음 듣기
                  </button>
                  <button type="button" onClick={() => removeReviewItem(item.id)}>
                    삭제
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  )
}
