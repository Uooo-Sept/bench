import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { ExperimentItem } from '../data/demo'
import {
  describeGitHubError,
  getExperimentsFile,
  mergeExperiments,
  putExperimentsFile,
  type GitHubConfig,
} from '../lib/github'

export type ExperimentSyncStatus = 'demo' | 'connecting' | 'syncing' | 'synced' | 'error'

export function useGitHubExperiments(
  config: GitHubConfig | null,
  experiments: ExperimentItem[],
  setExperiments: Dispatch<SetStateAction<ExperimentItem[]>>,
) {
  const [status, setStatus] = useState<ExperimentSyncStatus>(config ? 'connecting' : 'demo')
  const [error, setError] = useState<string | null>(null)
  const experimentsRef = useRef(experiments)
  experimentsRef.current = experiments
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
        const remote = await getExperimentsFile(cfg)
        if (generation !== generationRef.current) return

        let nextRuns: ExperimentItem[]
        let sha = remote?.sha
        const localRealRuns = experimentsRef.current.filter((run) => !run.sample)

        if (remote) {
          nextRuns = mergeExperiments(remote.experiments, localRealRuns)
          const mergedSnapshot = JSON.stringify(nextRuns)
          if (mergedSnapshot !== JSON.stringify(remote.experiments)) {
            if (generation !== generationRef.current) return
            sha = await putExperimentsFile(cfg, nextRuns, sha, 'BENCH: initialise experiments')
            if (generation !== generationRef.current) return
          }
        } else {
          nextRuns = localRealRuns
          if (nextRuns.length) {
            if (generation !== generationRef.current) return
            sha = await putExperimentsFile(cfg, nextRuns, sha, 'BENCH: initialise experiments')
            if (generation !== generationRef.current) return
          }
        }

        syncedSnapshotRef.current = JSON.stringify(nextRuns)
        setExperiments(nextRuns)
        readyRef.current = true
        setStatus('synced')
      } catch (err) {
        if (generation !== generationRef.current) return
        readyRef.current = false
        setStatus('error')
        setError(describeGitHubError(err))
      }
    },
    [setExperiments],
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

    const local = experiments
    const localSnapshot = JSON.stringify(local)
    if (localSnapshot === syncedSnapshotRef.current) return

    const generation = generationRef.current
    const cfg = config
    setStatus('syncing')
    setError(null)

    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const remote = await getExperimentsFile(cfg)
          if (generation !== generationRef.current) return

          const realLocal = local.filter((run) => !run.sample)
          const merged = remote ? mergeExperiments(remote.experiments, realLocal) : realLocal
          const mergedSnapshot = JSON.stringify(merged)
          const remoteSnapshot = remote ? JSON.stringify(remote.experiments) : null
          let sha = remote?.sha

          if (!remote || mergedSnapshot !== remoteSnapshot) {
            sha = await putExperimentsFile(cfg, merged, sha, 'BENCH: update experiments')
            if (generation !== generationRef.current) return
          }

          syncedSnapshotRef.current = mergedSnapshot
          if (
            JSON.stringify(experimentsRef.current) === localSnapshot &&
            mergedSnapshot !== localSnapshot
          ) {
            setExperiments(merged)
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
  }, [experiments, config, setExperiments])

  useEffect(() => {
    if (!config) return

    let cancelled = false
    const onFocus = async () => {
      if (!readyRef.current) return
      if (JSON.stringify(experimentsRef.current) !== syncedSnapshotRef.current) return

      try {
        const remote = await getExperimentsFile(config)
        if (cancelled || !remote) return
        const merged = mergeExperiments(remote.experiments, experimentsRef.current)
        const mergedSnapshot = JSON.stringify(merged)
        if (mergedSnapshot === syncedSnapshotRef.current) return
        syncedSnapshotRef.current = mergedSnapshot
        setExperiments(merged)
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
  }, [config, setExperiments])

  return { status, error }
}
