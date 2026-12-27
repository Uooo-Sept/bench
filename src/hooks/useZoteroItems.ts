import { useEffect, useState } from 'react'
import { papers as demoPapers, type PaperItem } from '../data/demo'
import {
  describeZoteroError,
  fetchZoteroItems,
  type ZoteroConfig,
} from '../lib/zotero'

export type ZoteroStatus = 'demo' | 'connecting' | 'synced' | 'error'

export function useZoteroItems(config: ZoteroConfig | null) {
  const [items, setItems] = useState<PaperItem[]>(demoPapers)
  const [status, setStatus] = useState<ZoteroStatus>(config ? 'connecting' : 'demo')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!config) {
      setItems(demoPapers)
      setStatus('demo')
      setError(null)
      return
    }

    let cancelled = false
    setStatus('connecting')
    setError(null)

    fetchZoteroItems(config)
      .then((papers) => {
        if (cancelled) return
        setItems(papers)
        setStatus('synced')
        setError(null)
      })
      .catch((err) => {
        if (cancelled) return
        setItems(demoPapers)
        setStatus('error')
        setError(describeZoteroError(err))
      })

    return () => {
      cancelled = true
    }
  }, [config])

  return { items, status, error }
}
