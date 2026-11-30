/**
 * 영어 문장을 영어 음성으로 읽도록 설정합니다.
 * lang만 지정하면 해당 음성이 없는 PC에서는 기본(한국어) 음성이 영어를 읽을 수 있어,
 * 설치된 영어 음성 중 가장 자연스러운 것을 직접 고릅니다.
 */
const ACCENT_ORDER = ['en-us', 'en-au', 'en-gb', 'en-nz']

function score(voice: SpeechSynthesisVoice): number {
  const lang = voice.lang.toLowerCase().replace('_', '-')
  let points = 0
  if (/natural|neural/i.test(voice.name)) points += 100
  else if (/google/i.test(voice.name)) points += 60
  const accent = ACCENT_ORDER.indexOf(lang)
  if (accent >= 0) points += 20 - accent * 4
  return points
}

export function pickEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const english = voices.filter((voice) => /^en([-_]|$)/i.test(voice.lang))
  return english.sort((a, b) => score(b) - score(a))[0] ?? null
}

// 일부 브라우저는 음성 목록을 늦게 불러오므로 미리 요청해 둡니다.
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices()
}

export function applyEnglishVoice(utterance: SpeechSynthesisUtterance): void {
  const voice = pickEnglishVoice(window.speechSynthesis.getVoices())
  if (!voice) return
  utterance.voice = voice
  utterance.lang = voice.lang
}
