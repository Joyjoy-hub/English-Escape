import type { Mission } from '../../types/mission'

import { day1Mission } from './day1'
import { missions } from './index'

/** 저장된 미션 id에 맞는 최신 미션 정의를 반환합니다 (exploreMode·composite·panels 포함). */
export function resolveMission(stored: Mission | null): Mission {
  if (!stored) return day1Mission
  const latest = missions.find((mission) => mission.id === stored.id)
  if (!latest) return stored
  return latest
}