import { useCallback, useEffect, useRef, useState } from 'react'
import {
  describeGitHubError,
  getJsonFile,
  putJsonFile,
  type GitHubConfig,
} from '../lib/github'
import {
  DEFAULT_NOTIFICATION_CONFIG,
  normalizeNotificationConfig,
  type NotificationConfig,
} from '../lib/notifications'

const STORAGE_KEY = 'bench.notifications.v1'

function readLocal() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored
      ? normalizeNotificationConfig(JSON.parse(stored))
      : { ...DEFAULT_NOTIFICATION_CONFIG }
  } catch {
    return { ...DEFAULT_NOTIFICATION_CONFIG }
  }
}

function writeLocal(value: NotificationConfig) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // Local cache is optional; the data repository remains the source of truth.
  }
}

export type NotificationSettingsStatus =
  | 'demo'
  | 'connecting'
  | 'saving'
  | 'synced'
  | 'error'

export function useNotificationSettings(config: GitHubConfig | null) {
  const [settings, setSettings] = useState<NotificationConfig>(() => readLocal())
  const [status, setStatus] = useState<NotificationSettingsStatus>(
    config ? 'connecting' : 'demo',
  )
  const [error, setError] = useState<string | null>(null)
  const requestRef = useRef(0)

  useEffect(() => {
    const request = ++requestRef.current
    if (!config) {
      setStatus('demo')
      setError(null)
      return
    }

    setStatus('connecting')
    setError(null)
    void (async () => {
      try {
        const file = await getJsonFile<Partial<NotificationConfig>>(
          config,
          'notifications.json',
        )
        if (request !== requestRef.current) return
        if (file?.data) {
          const next = normalizeNotificationConfig(file.data)
          setSettings(next)
          writeLocal(next)
        }
        setStatus('synced')
      } catch (err) {
        if (request !== requestRef.current) return
        setStatus('error')
        setError(describeGitHubError(err))
      }
    })()
  }, [config])

  const saveSettings = useCallback(
    async (next: NotificationConfig) => {
      const normalized: NotificationConfig = {
        ...next,
        version: 1,
        updatedAt: new Date().toISOString(),
      }
      setSettings(normalized)
      writeLocal(normalized)
      if (!config) {
        setStatus('demo')
        return
      }

      setStatus('saving')
      setError(null)
      try {
        const file = await getJsonFile<Partial<NotificationConfig>>(
          config,
          'notifications.json',
        )
        await putJsonFile(
          config,
          'notifications.json',
          normalized,
          file?.sha,
          'BENCH: update reminder settings',
        )
        setStatus('synced')
      } catch (err) {
        setStatus('error')
        setError(describeGitHubError(err))
        throw err
      }
    },
    [config],
  )

  return { settings, saveSettings, status, error }
}
