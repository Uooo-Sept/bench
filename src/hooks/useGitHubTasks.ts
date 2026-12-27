import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { TaskItem } from '../data/demo'
import {
  describeGitHubError,
  getTasksFile,
  mergeTasks,
  putTasksFile,
  type GitHubConfig,
} from '../lib/github'

export type SyncStatus = 'demo' | 'connecting' | 'syncing' | 'synced' | 'error'

export function useGitHubTasks(
  config: GitHubConfig | null,
  tasks: TaskItem[],
  setTasks: Dispatch<SetStateAction<TaskItem[]>>,
) {
  const [status, setStatus] = useState<SyncStatus>(config ? 'connecting' : 'demo')
  const [error, setError] = useState<string | null>(null)
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null)
  const tasksRef = useRef(tasks)
  tasksRef.current = tasks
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
        const remote = await getTasksFile(cfg)
        if (generation !== generationRef.current) return

        let nextTasks: TaskItem[]
        let sha = remote?.sha
        const localRealTasks = tasksRef.current.filter((task) => !task.sample)

        if (remote) {
          // Merge both computers' real tasks; demo tasks never enter a real repository.
          nextTasks = mergeTasks(remote.tasks, localRealTasks)
          const mergedSnapshot = JSON.stringify(nextTasks)
          if (mergedSnapshot !== JSON.stringify(remote.tasks)) {
            if (generation !== generationRef.current) return
            sha = await putTasksFile(cfg, nextTasks, sha, 'BENCH: initialise tasks')
            if (generation !== generationRef.current) return
          }
        } else {
          // A brand-new data repository starts with the real tasks already on screen.
          nextTasks = localRealTasks
          if (nextTasks.length) {
            if (generation !== generationRef.current) return
            sha = await putTasksFile(cfg, nextTasks, sha, 'BENCH: initialise tasks')
            if (generation !== generationRef.current) return
          }
        }

        syncedSnapshotRef.current = JSON.stringify(nextTasks)
        setTasks(nextTasks)
        readyRef.current = true
        setStatus('synced')
        setLastSyncedAt(new Date())
      } catch (err) {
        if (generation !== generationRef.current) return
        readyRef.current = false
        setStatus('error')
        setError(describeGitHubError(err))
      }
    },
    [setTasks],
  )

  useEffect(() => {
    if (!config) {
      generationRef.current += 1
      readyRef.current = false
      syncedSnapshotRef.current = null
      setStatus('demo')
      setError(null)
      setLastSyncedAt(null)
      return
    }

    void boot(config)
    return () => {
      generationRef.current += 1
    }
  }, [config, boot])

  useEffect(() => {
    if (!config || !readyRef.current) return

    const local = tasks
    const localSnapshot = JSON.stringify(local)
    if (localSnapshot === syncedSnapshotRef.current) return

    const generation = generationRef.current
    const cfg = config
    setStatus('syncing')
    setError(null)

    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const remote = await getTasksFile(cfg)
          if (generation !== generationRef.current) return

          const merged = remote ? mergeTasks(remote.tasks, local) : local
          const mergedSnapshot = JSON.stringify(merged)
          const remoteSnapshot = remote ? JSON.stringify(remote.tasks) : null
          let sha = remote?.sha

          if (!remote || mergedSnapshot !== remoteSnapshot) {
            sha = await putTasksFile(cfg, merged, sha, 'BENCH: update tasks')
            if (generation !== generationRef.current) return
          }

          syncedSnapshotRef.current = mergedSnapshot
          if (JSON.stringify(tasksRef.current) === localSnapshot && mergedSnapshot !== localSnapshot) {
            setTasks(merged)
          }
          readyRef.current = true
          setStatus('synced')
          setLastSyncedAt(new Date())
          setError(null)
        } catch (err) {
          if (generation !== generationRef.current) return
          setStatus('error')
          setError(describeGitHubError(err))
        }
      })()
    }, 750)

    return () => window.clearTimeout(timer)
  }, [tasks, config, setTasks])

  // When you come back to this window, fetch work saved from the other computer.
  // Skip if the current task list still has unsynced local edits.
  useEffect(() => {
    if (!config) return

    let cancelled = false
    const onFocus = async () => {
      if (!readyRef.current) return
      if (JSON.stringify(tasksRef.current) !== syncedSnapshotRef.current) return

      try {
        const remote = await getTasksFile(config)
        if (cancelled || !remote) return
        const merged = mergeTasks(remote.tasks, tasksRef.current)
        const mergedSnapshot = JSON.stringify(merged)
        if (mergedSnapshot === syncedSnapshotRef.current) return
        syncedSnapshotRef.current = mergedSnapshot
        setTasks(merged)
        setStatus('synced')
        setLastSyncedAt(new Date())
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
  }, [config, setTasks])

  return { status, error, lastSyncedAt }
}
