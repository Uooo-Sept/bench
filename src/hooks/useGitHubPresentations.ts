import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { PresentationItem } from '../data/demo'
import {
  describeGitHubError,
  getPresentationsFile,
  mergePresentations,
  putPresentationsFile,
  type GitHubConfig,
} from '../lib/github'

export type PresentationSyncStatus = 'demo' | 'connecting' | 'syncing' | 'synced' | 'error'

export function useGitHubPresentations(
  config: GitHubConfig | null,
  presentations: PresentationItem[],
  setPresentations: Dispatch<SetStateAction<PresentationItem[]>>,
) {
  const [status, setStatus] = useState<PresentationSyncStatus>(config ? 'connecting' : 'demo')
  const [error, setError] = useState<string | null>(null)
  const presentationsRef = useRef(presentations)
  presentationsRef.current = presentations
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
        const remote = await getPresentationsFile(cfg)
        if (generation !== generationRef.current) return

        const local = presentationsRef.current
        const next = remote
          ? mergePresentations(remote.presentations, local)
          : local
        const nextSnapshot = JSON.stringify(next)
        let sha = remote?.sha

        if (
          (!remote && local.length > 0) ||
          (remote && nextSnapshot !== JSON.stringify(remote.presentations))
        ) {
          if (generation !== generationRef.current) return
          sha = await putPresentationsFile(
            cfg,
            next,
            sha,
            'BENCH: initialise presentations',
          )
          if (generation !== generationRef.current) return
        }

        syncedSnapshotRef.current = nextSnapshot
        setPresentations(next)
        readyRef.current = true
        setStatus('synced')
      } catch (err) {
        if (generation !== generationRef.current) return
        readyRef.current = false
        setStatus('error')
        setError(describeGitHubError(err))
      }
    },
    [setPresentations],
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

    const local = presentations
    const localSnapshot = JSON.stringify(local)
    if (localSnapshot === syncedSnapshotRef.current) return

    const generation = generationRef.current
    const cfg = config
    setStatus('syncing')
    setError(null)

    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const remote = await getPresentationsFile(cfg)
          if (generation !== generationRef.current) return

          const merged = remote
            ? mergePresentations(remote.presentations, local)
            : local
          const mergedSnapshot = JSON.stringify(merged)
          const remoteSnapshot = remote
            ? JSON.stringify(remote.presentations)
            : null
          let sha = remote?.sha

          if (!remote || mergedSnapshot !== remoteSnapshot) {
            sha = await putPresentationsFile(
              cfg,
              merged,
              sha,
              'BENCH: update presentations',
            )
            if (generation !== generationRef.current) return
          }

          syncedSnapshotRef.current = mergedSnapshot
          if (
            JSON.stringify(presentationsRef.current) === localSnapshot &&
            mergedSnapshot !== localSnapshot
          ) {
            setPresentations(merged)
          }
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
  }, [presentations, config, setPresentations])

  useEffect(() => {
    if (!config) return

    let cancelled = false
    const onFocus = async () => {
      if (!readyRef.current) return
      if (
        JSON.stringify(presentationsRef.current) !== syncedSnapshotRef.current
      ) {
        return
      }

      try {
        const remote = await getPresentationsFile(config)
        if (cancelled || !remote) return
        const merged = mergePresentations(
          remote.presentations,
          presentationsRef.current,
        )
        const mergedSnapshot = JSON.stringify(merged)
        if (mergedSnapshot === syncedSnapshotRef.current) return
        syncedSnapshotRef.current = mergedSnapshot
        setPresentations(merged)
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
  }, [config, setPresentations])

  return { status, error }
}
