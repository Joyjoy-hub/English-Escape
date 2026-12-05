import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

type ProgressState = {
  /** 끝까지 마친(결과 화면까지 간) 미션 id 목록 */
  completedMissionIds: string[]
}

type ProgressActions = {
  completeMission: (missionId: string) => void
}

/** 미션을 마쳤는지 기억해 두었다가, 다음 장소를 여는 데 씁니다. */
export const useProgressStore = create<ProgressState & ProgressActions>()(
  persist(
    (set) => ({
      completedMissionIds: [],
      completeMission: (missionId) =>
        set((state) =>
          state.completedMissionIds.includes(missionId)
            ? state
            : { completedMissionIds: [...state.completedMissionIds, missionId] },
        ),
    }),
    {
      name: 'english-escape-progress',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
