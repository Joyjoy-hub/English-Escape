import { useEffect } from 'react'
import { useLocation } from 'react-router'

import { setMusicScene } from '../lib/bgm'

/** 주소에 따라 배경음악 곡을 고릅니다. 첫 화면과 계정 화면은 오프닝 곡, 나머지는 게임 곡. */
export function MusicScene() {
  const { pathname } = useLocation()
  useEffect(() => {
    setMusicScene(pathname === '/' || pathname === '/auth' ? 'opening' : 'game')
  }, [pathname])
  return null
}
