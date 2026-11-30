import { speak } from '../../lib/tts/ttsClient'

export function speakEnglish(text: string, rate = 1) {
  void speak('study', text, { rate })
}
