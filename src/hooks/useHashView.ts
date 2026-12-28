import { useCallback, useEffect, useState } from 'react'
import type { ViewKey } from '../data/demo'

const VIEW_KEYS: ViewKey[] = [
  'today',
  'experiments',
  'research',
  'literature',
  'manuscript',
  'github',
  'weekly',
  'meetings',
]

function readHash(): ViewKey {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  return (VIEW_KEYS as string[]).includes(hash) ? (hash as ViewKey) : 'today'
}

export function useHashView() {
  const [view, setView] = useState<ViewKey>(() => readHash())

  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/today')
    }
    const onHashChange = () => setView(readHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = useCallback((next: ViewKey) => {
    if (next !== readHash()) {
      window.location.hash = `#/${next}`
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  return { view, navigate }
}
