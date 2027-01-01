import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { describeGitHubError, getJsonFile, putJsonFile, type GitHubConfig } from '../lib/github'
import { normalizeNotebook, type NotebookData } from '../lib/notebook'

export type NotebookSyncStatus = 'demo' | 'connecting' | 'syncing' | 'synced' | 'error'

const FILE = 'notebook.json'
const WRITE_DELAY = 1400

function timeOf(data: NotebookData | undefined) {
  return data?.updatedAt ? Date.parse(data.updatedAt) || 0 : 0
}

export function useGitHubNotebook(
  config: GitHubConfig | null,
  notebook: NotebookData,
  setNotebook: Dispatch<SetStateAction<NotebookData>>,
) {
  const [status, setStatus] = useState<NotebookSyncStatus>(config ? 'connecting' : 'demo')
  const [error, setError] = useState<string | null>(null)
  const notebookRef = useRef(notebook)
  notebookRef.current = notebook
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
        const remote = await getJsonFile<unknown>(cfg, FILE)
        if (generation !== generationRef.current) return

        const local = notebookRef.current
        let next = local
        let sha = remote?.sha

        if (remote) {
          const remoteData = normalizeNotebook(remote.data)
          if (!remoteData) throw new Error('notebook.json 格式无效')
          if (timeOf(local) > timeOf(remoteData)) {
            sha = await putJsonFile(cfg, FILE, local, sha, 'BENCH: update notebook')
            if (generation !== generationRef.current) return
          } else {
            next = remoteData
          }
        } else if (local.text.trim()) {
          sha = await putJsonFile(cfg, FILE, local, sha, 'BENCH: initialise notebook')
          if (generation !== generationRef.current) return
        }

        syncedSnapshotRef.current = JSON.stringify(next)
        setNotebook(next)
        readyRef.current = true
        setStatus('synced')
      } catch (err) {
        if (generation !== generationRef.current) return
        readyRef.current = false
        setStatus('error')
        setError(describeGitHubError(err))
      }
    },
    [setNotebook],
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

    const local = notebook
    const localSnapshot = JSON.stringify(local)
    if (localSnapshot === syncedSnapshotRef.current) return

    const generation = generationRef.current
    const cfg = config
    setStatus('syncing')
    setError(null)

    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const remote = await getJsonFile<unknown>(cfg, FILE)
          if (generation !== generationRef.current) return

          const remoteData = remote ? normalizeNotebook(remote.data) : null
          if (remote && !remoteData) throw new Error('notebook.json 格式无效')
          let sha = remote?.sha
          let next = local

          if (remoteData && timeOf(remoteData) >= timeOf(local)) {
            next = remoteData
          } else {
            sha = await putJsonFile(cfg, FILE, local, sha, 'BENCH: update notebook')
            if (generation !== generationRef.current) return
          }

          syncedSnapshotRef.current = JSON.stringify(next)
          setNotebook(next)
          readyRef.current = true
          setStatus('synced')
          setError(null)
        } catch (err) {
          if (generation !== generationRef.current) return
          setStatus('error')
          setError(describeGitHubError(err))
        }
      })()
    }, WRITE_DELAY)

    return () => window.clearTimeout(timer)
  }, [notebook, config, setNotebook])

  useEffect(() => {
    if (!config) return

    let cancelled = false
    const onFocus = async () => {
      if (!readyRef.current) return
      if (JSON.stringify(notebookRef.current) !== syncedSnapshotRef.current) return

      try {
        const remote = await getJsonFile<unknown>(config, FILE)
        if (cancelled || !remote) return
        const remoteData = normalizeNotebook(remote.data)
        if (!remoteData) throw new Error('notebook.json 格式无效')
        if (timeOf(remoteData) <= timeOf(notebookRef.current)) return
        syncedSnapshotRef.current = JSON.stringify(remoteData)
        setNotebook(remoteData)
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
  }, [config, setNotebook])

  return { status, error }
}
