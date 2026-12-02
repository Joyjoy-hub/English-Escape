import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import App from './App.tsx'
import { runDevSupabaseConnectionCheck } from './lib/runDevSupabaseConnectionCheck'
import './index.css'
import './lib/bgm'
import './lib/sfx'

runDevSupabaseConnectionCheck()

// 개발 중에는 콘솔에서 testTts()로 AI 음성 연결을 확인할 수 있습니다.
if (import.meta.env.DEV) {
  void import('./lib/tts/ttsClient').then(({ testTts }) => Object.assign(window, { testTts }))
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
