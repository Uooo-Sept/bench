import { useCallback, useEffect, useState } from 'react'
import {
  mergeInsights,
  type InsightStore,
} from '../lib/ai'
import {
  getJsonFile,
  putJsonFile,
  type GitHubConfig,
} from '../lib/github'

const STORAGE_KEY = 'bench.insights.v1'

function readLocal(): InsightStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { version: 1, updatedAt: new Date().toISOString() }
    const parsed = JSON.parse(raw) as InsightStore
    return parsed.version === 1 ? parsed : { version: 1, updatedAt: new Date().toISOString() }
  } catch {
    return { version: 1, updatedAt: new Date().toISOString() }
  }
}

function writeLocal(value: InsightStore) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // Local cache failure should not break generation.
  }
}

export function useAIInsights(githubConfig: GitHubConfig | null) {
  const [insights, setInsights] = useState<InsightStore>(readLocal)

  useEffect(() => {
    if (!githubConfig) return

    let cancelled = false
    getJsonFile<InsightStore>(githubConfig, 'insights.json')
      .then((remote) => {
        if (cancelled || !remote) return
        const merged = mergeInsights(remote.data, readLocal())
        setInsights(merged)
        writeLocal(merged)
      })
      .catch(() => {
        // Keep local insights when the remote file cannot be read.
      })

    return () => {
      cancelled = true
    }
  }, [githubConfig])

  const saveInsights = useCallback(
    async (next: InsightStore) => {
      const localNext: InsightStore = {
        ...next,
        version: 1,
        updatedAt: new Date().toISOString(),
      }
      setInsights(localNext)
      writeLocal(localNext)

      if (!githubConfig) return

      const remote = await getJsonFile<InsightStore>(githubConfig, 'insights.json')
      const merged = mergeInsights(remote?.data, localNext)
      await putJsonFile(
        githubConfig,
        'insights.json',
        merged,
        remote?.sha,
        'BENCH: update AI insights',
      )
      setInsights(merged)
      writeLocal(merged)
    },
    [githubConfig],
  )

  return { insights, saveInsights }
}
