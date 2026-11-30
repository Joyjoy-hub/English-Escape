import type { ExitSceneObject } from '../types/mission'

/** 정답 문 중심(%) — 좌표는 미션 JSON door 객체에서 계산 */
export function doorZoomCenter(door: ExitSceneObject): { x: number; y: number } {
  return {
    x: door.leftPercent + door.widthPercent / 2,
    y: door.topPercent + door.widthPercent * 0.48,
  }
}

export function collectExitImageUrls(backgroundImage: string, objects: ExitSceneObject[]): string[] {
  return [backgroundImage, ...objects.map((o) => o.image)]
}