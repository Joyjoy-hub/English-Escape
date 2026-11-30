import { create } from 'zustand'

export type CloudLoadStatus = 'idle' | 'loading' | 'ready' | 'error'

type CloudSyncState = {
  reviewStatus: CloudLoadStatus
  reviewMessage: string | null
  setReviewStatus: (status: CloudLoadStatus, message?: string | null) => void
  reset: () => void
}

export const useCloudSyncStore = create<CloudSyncState>((set) => ({
  reviewStatus: 'idle',
  reviewMessage: null,
  setReviewStatus: (reviewStatus, reviewMessage = null) => set({ reviewStatus, reviewMessage }),
  reset: () => set({ reviewStatus: 'idle', reviewMessage: null }),
}))