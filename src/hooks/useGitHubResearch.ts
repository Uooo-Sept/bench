import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { GitHubConfig } from '../lib/github'
import { describeGitHubError, getJsonFile, putJsonFile } from '../lib/github'
import {
  normalizeResearch,
  type ResearchData,
} from '../lib/research'

export type ResearchSyncStatus = 'demo' | 'connecting' | 'syncing' | 'synced' | 'error'

function timeOf(data: ResearchData | undefined) {
  return data?.updatedAt ? Date.parse(data.updatedAt) || 0 : 0
}

export function useGitHubResearch(
  config: GitHubConfig | null,
  research: ResearchData,
  setResearch: Dispatch<SetStateAction<ResearchData>>,
) {
  const [status, setStatus] = useState<ResearchSyncStatus>(config ? 'connecting' : 'demo')
  const [error, setError] = useState<string | null>(null)
  const researchRef = useRef(research)
  researchRef.current = research
  const readyRef = useRef(false)
  const generationRef = useRef(0)
  const syncedSnapshotRef = useRef<string | null>(null)

  const boot = useCallback(
    async (cfg: GitHubConfig) => {
      const generation = ++generationRef.current
      readyRef.current = false
      syncedSnapshotRef.current = null
      setStatus('connecting')
      setError(null)

      try {
        const remote = await getJsonFile<unknown>(cfg, 'research.json')
        if (generation !== generationRef.current) return

        const local = researchRef.current
        let next = local
        let sha = remote?.sha

        if (remote) {
          const remoteData = normalizeResearch(remote.data)
          if (!remoteData) throw new Error('research.json 格式无效')
          if (timeOf(local) > timeOf(remoteData)) {
            sha = await putJsonFile(cfg, 'research.json', local, sha, 'BENCH: update research')
            if (generation !== generationRef.current) return
          } else {
            next = remoteData
          }
        } else {
          // The initial project/stages are the user's real setup, not generic demo content.
          sha = await putJsonFile(cfg, 'research.json', local, sha, 'BENCH: initialise research')
          if (generation !== generationRef.current) return
        }

        syncedSnapshotRef.current = JSON.stringify(next)
        setResearch(next)
        readyRef.current = true
        setStatus('synced')
      } catch (err) {
        if (generation !== generationRef.current) return
        readyRef.current = false
        setStatus('error')
        setError(describeGitHubError(err))
      }
    },
    [setResearch],
  )

  useEffect(() => {
    if (!config) {
      generationRef.current += 1
      readyRef.current = false
      syncedSnapshotRef.current = null
      setStatus('demo')
      setError(null)
      return
    }

    void boot(config)
    return () => {
      generationRef.current += 1
    }
  }, [config, boot])

  useEffect(() => {
    if (!config || !readyRef.current) return

    const local = research
    const localSnapshot = JSON.stringify(local)
    if (localSnapshot === syncedSnapshotRef.current) return

    const generation = generationRef.current
    const cfg = config
    setStatus('syncing')
    setError(null)

    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const remote = await getJsonFile<unknown>(cfg, 'research.json')
          if (generation !== generationRef.current) return

          const remoteData = remote ? normalizeResearch(remote.data) : null
          if (remote && !remoteData) throw new Error('research.json 格式无效')
          let sha = remote?.sha
          let next = local

          if (remoteData && timeOf(remoteData) >= timeOf(local)) {
            next = remoteData
          } else {
            sha = await putJsonFile(cfg, 'research.json', local, sha, 'BENCH: update research')
            if (generation !== generationRef.current) return
          }

          syncedSnapshotRef.current = JSON.stringify(next)
          setResearch(next)
          readyRef.current = true
          setStatus('synced')
          setError(null)
        } catch (err) {
          if (generation !== generationRef.current) return
          setStatus('error')
          setError(describeGitHubError(err))
        }
      })()
    }, 750)

    return () => window.clearTimeout(timer)
  }, [research, config, setResearch])

  useEffect(() => {
    if (!config) return

    let cancelled = false
    const onFocus = async () => {
      if (!readyRef.current) return
      if (JSON.stringify(researchRef.current) !== syncedSnapshotRef.current) return

      try {
        const remote = await getJsonFile<unknown>(config, 'research.json')
        if (cancelled || !remote) return
        const remoteData = normalizeResearch(remote.data)
        if (!remoteData) throw new Error('research.json 格式无效')
        if (timeOf(remoteData) <= timeOf(researchRef.current)) return
        syncedSnapshotRef.current = JSON.stringify(remoteData)
        setResearch(remoteData)
        setStatus('synced')
        setError(null)
      } catch (err) {
        if (cancelled) return
        setStatus('error')
        setError(describeGitHubError(err))
      }
    }

    window.addEventListener('focus', onFocus)
    return () => {
      cancelled = true
      window.removeEventListener('focus', onFocus)
    }
  }, [config, setResearch])

  return { status, error }
}
