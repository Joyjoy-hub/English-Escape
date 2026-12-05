import { day1Mission } from './day1'
import { lodgingMission } from './lodging'
import type { Mission } from '../../types/mission'

export const missions: Mission[] = [day1Mission, lodgingMission]

/**
 * 앞선 미션을 마쳐야 열리는 미션. 키: 미션 id, 값: 먼저 마쳐야 하는 미션 id.
 * 여기에 없는 미션은 처음부터 열려 있습니다.
 */
export const missionUnlocks: Record<string, string> = {
  [lodgingMission.id]: day1Mission.id,
}

export function isMissionUnlocked(mission: Mission, completedMissionIds: string[]): boolean {
  const requiredId = missionUnlocks[mission.id]
  return !requiredId || completedMissionIds.includes(requiredId)
}
