import { useEffect } from 'react'
import type { ReactNode } from 'react'

import { initCloudSync } from '../lib/cloudSync/initCloudSync'
import { subscribeToAuthChanges } from '../store/authStore'

type AuthInitializerProps = {
  children: ReactNode
}

export function AuthInitializer({ children }: AuthInitializerProps) {
  useEffect(() => {
    const stopAuth = subscribeToAuthChanges()
    const stopSync = initCloudSync()
    return () => {
      stopAuth()
      stopSync()
    }
  }, [])
  return children
}