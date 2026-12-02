import { deleteReviewItem, fetchReviewItemsForUser, upsertReviewItems } from './reviewSync'
import { fetchLatestGameSave, applyGameSaveRow, upsertGameSave } from './gameSaveSync'
import { applyUserSettings, fetchUserSettings, upsertUserSettings } from './settingsSync'
import { useAuthStore } from '../../store/authStore'
import { useCloudSyncStore } from '../../store/cloudSyncStore'
import { useGameStore } from '../../store/gameStore'
import { useReviewStore } from '../../store/reviewStore'
import { useSettingsStore } from '../../store/settingsStore'

let activeUserId: string | null = null
let hydrating = false
let gamePushTimer: ReturnType<typeof setTimeout> | null = null
let settingsPushTimer: ReturnType<typeof setTimeout> | null = null

async function waitForPersistHydration(): Promise<void> {
  const waits: Promise<void>[] = []
  if (!useGameStore.persist.hasHydrated()) {
    waits.push(
      new Promise((resolve) => {
        const unsub = useGameStore.persist.onFinishHydration(() => {
          unsub()
          resolve()
        })
      }),
    )
  }
  if (!useReviewStore.persist.hasHydrated()) {
    waits.push(
      new Promise((resolve) => {
        const unsub = useReviewStore.persist.onFinishHydration(() => {
          unsub()
          resolve()
        })
      }),
    )
  }
  if (!useSettingsStore.persist.hasHydrated()) {
    waits.push(
      new Promise((resolve) => {
        const unsub = useSettingsStore.persist.onFinishHydration(() => {
          unsub()
          resolve()
        })
      }),
    )
  }
  await Promise.all(waits)
}

async function hydrateUserData(userId: string): Promise<void> {
  hydrating = true
  useCloudSyncStore.getState().setReviewStatus('loading', null)

  await waitForPersistHydration()

  const [reviewRes, gameRes, settingsRes] = await Promise.all([
    fetchReviewItemsForUser(userId),
    fetchLatestGameSave(userId),
    fetchUserSettings(userId),
  ])

  if (reviewRes.error) {
    useCloudSyncStore.getState().setReviewStatus('error', '복습 노트를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.')
  } else {
    useReviewStore.getState().setItemsFromCloud(reviewRes.items)
    useCloudSyncStore.getState().setReviewStatus('ready', null)
  }

  if (!gameRes.error && gameRes.row) {
    applyGameSaveRow(gameRes.row)
  }

  if (!settingsRes.error && settingsRes.row) {
    applyUserSettings(settingsRes.row)
  }

  hydrating = false
}

function clearLocalUserData(): void {
  useReviewStore.getState().clearAll()
  useGameStore.setState({
    mission: null,
    step: 'intro',
    clues: [],
    unlockedLockIds: [],
    slots: { purpose: false, duration: false, lodging: false, declare: false },
    mistakes: [],
    hintCount: 0,
  })
  useSettingsStore.getState().resetSettings()
  useCloudSyncStore.getState().reset()
  void useReviewStore.persist.clearStorage()
  void useGameStore.persist.clearStorage()
  void useSettingsStore.persist.clearStorage()
}

function scheduleGamePush(userId: string): void {
  if (hydrating) return
  if (gamePushTimer) clearTimeout(gamePushTimer)
  gamePushTimer = setTimeout(() => {
    void upsertGameSave(userId)
  }, 800)
}

function scheduleSettingsPush(userId: string): void {
  if (hydrating) return
  if (settingsPushTimer) clearTimeout(settingsPushTimer)
  settingsPushTimer = setTimeout(() => {
    void upsertUserSettings(userId)
  }, 400)
}

function handleReviewDelta(userId: string, prevItems: { id: string }[], nextItems: { id: string; missionId: string; mine: string; natural: string; createdAt: string }[]): void {
  if (hydrating) return

  const prevIds = new Set(prevItems.map((item) => item.id))
  const nextIds = new Set(nextItems.map((item) => item.id))

  const added = nextItems.filter((item) => !prevIds.has(item.id))
  const removedIds = prevItems.filter((item) => !nextIds.has(item.id)).map((item) => item.id)

  if (added.length > 0) {
    void upsertReviewItems(userId, added).then(() => {
      useCloudSyncStore.getState().setReviewStatus('ready', null)
    })
  }

  for (const id of removedIds) {
    void deleteReviewItem(userId, id)
  }
}

export function initCloudSync(): () => void {
  const unsubAuth = useAuthStore.subscribe((state) => {
    const userId = state.user?.id ?? null
  if (userId === activeUserId) return

    if (userId) {
      activeUserId = userId
      void hydrateUserData(userId)
      return
    }

    if (activeUserId) {
      clearLocalUserData()
    }
    activeUserId = null
  })

  const unsubReview = useReviewStore.subscribe((state, prev) => {
    const userId = activeUserId
    if (!userId) return
    if (state.items === prev.items) return
    handleReviewDelta(userId, prev.items, state.items)
  })

  const unsubGame = useGameStore.subscribe((state, prev) => {
    const userId = activeUserId
    if (!userId || !state.mission) return
    if (
      state.step === prev.step &&
      state.clues === prev.clues &&
      state.unlockedLockIds === prev.unlockedLockIds &&
      state.slots === prev.slots &&
      state.mistakes === prev.mistakes &&
      state.hintCount === prev.hintCount &&
      state.mission?.id === prev.mission?.id
    ) {
      return
    }
    scheduleGamePush(userId)
  })

  const unsubSettings = useSettingsStore.subscribe((state, prev) => {
    const userId = activeUserId
    if (!userId) return
    if (
      state.soundEnabled === prev.soundEnabled &&
      state.musicEnabled === prev.musicEnabled &&
      state.subtitlesEnabled === prev.subtitlesEnabled &&
      state.hintSoundEnabled === prev.hintSoundEnabled
    ) {
      return
    }
    scheduleSettingsPush(userId)
  })

  const bootUser = useAuthStore.getState().user?.id
  if (bootUser) {
    activeUserId = bootUser
    void hydrateUserData(bootUser)
  }

  return () => {
    unsubAuth()
    unsubReview()
    unsubGame()
    unsubSettings()
    if (gamePushTimer) clearTimeout(gamePushTimer)
    if (settingsPushTimer) clearTimeout(settingsPushTimer)
  }
}