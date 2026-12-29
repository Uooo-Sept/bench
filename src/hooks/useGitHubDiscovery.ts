import { useCallback, useEffect, useRef, useState } from 'react'
import {
  EMPTY_DISCOVERY,
  fetchGitHubDiscovery,
  type DiscoveryData,
} from '../lib/githubDiscover'
import { describeGitHubError, type GitHubConfig } from '../lib/github'

const CACHE_KEY = 'bench.github.discovery.v2'

type DiscoveryCache = {
  fetchedAt: number
  day: string
  data: DiscoveryData
}

function localDayKey() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function readCache(): DiscoveryCache | null {
  try {
    const stored = window.localStorage.getItem(CACHE_KEY)
    if (!stored) return null
    const value = JSON.parse(stored) as DiscoveryCache
    if (!value || typeof value.fetchedAt !== 'number' || typeof value.day !== 'string' || !value.data) return null
    return value
  } catch {
    return null
  }
}

function writeCache(cache: DiscoveryCache) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Cache is optional; recommendations can still load online.
  }
}

export type GitHubDiscoveryState = {
  data: DiscoveryData
  loading: boolean
  error: string | null
  updatedAt: number | null
  refresh: () => void
}

export function useGitHubDiscovery(
  config: GitHubConfig | null,
  active: boolean,
): GitHubDiscoveryState {
  const initialCache = readCache()
  const [data, setData] = useState<DiscoveryData>(initialCache?.data ?? EMPTY_DISCOVERY)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<number | null>(initialCache?.fetchedAt ?? null)
  const requestRef = useRef(0)

  const load = useCallback(
    async (force = false) => {
      const request = ++requestRef.current
      const cache = readCache()
      if (cache) {
        setData(cache.data)
        setUpdatedAt(cache.fetchedAt)
      }
      if (!force && cache && cache.day === localDayKey()) {
        setLoading(false)
        setError(null)
        return
      }

      setLoading(true)
      setError(null)
      try {
        const next = await fetchGitHubDiscovery(config)
        if (request !== requestRef.current) return
        const fetchedAt = Date.now()
        setData(next)
        setUpdatedAt(fetchedAt)
        writeCache({ fetchedAt, day: localDayKey(), data: next })
      } catch (err) {
        if (request !== requestRef.current) return
        setError(describeGitHubError(err))
      } finally {
        if (request === requestRef.current) setLoading(false)
      }
    },
    [config],
  )

  useEffect(() => {
    if (!active) return
    void load()
    return () => {
      requestRef.current += 1
    }
  }, [active, load])

  const refresh = useCallback(() => {
    void load(true)
  }, [load])

  return { data, loading, error, updatedAt, refresh }
}
