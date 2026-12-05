import { day1Mission } from './day1'
import { lodgingMission } from './lodging'

/**
 * 장소 선택에 열어 둘 미션. 지금은 공항만 열려 있고 나머지는 "Coming soon"으로 보입니다.
 * 숙소를 다시 열려면 아래 값을 true로 바꾸세요.
 */
const LODGING_OPEN = false

export const missions = LODGING_OPEN ? [day1Mission, lodgingMission] : [day1Mission]
