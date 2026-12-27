import { useEffect, useState } from 'react'
import { commits as demoCommits, githubItems as demoItems } from '../data/demo'
import {
  describeGitHubError,
  fetchGitHubActivity,
  type GitHubConfig,
} from '../lib/github'

type ActivityState = {
  items: typeof demoItems
  commits: typeof demoCommits
  repoName: string
  live: boolean
  loading: boolean
  error: string | null
}

const demoState: ActivityState = {
  items: demoItems,
  commits: demoCommits,
  repoName: 'ecModel',
  live: false,
  loading: false,
  error: null,
}

export function useGitHubActivity(config: GitHubConfig | null, active: boolean) {
  const [state, setState] = useState<ActivityState>(demoState)

  useEffect(() => {
    if (!config || !active) {
      if (!config) setState(demoState)
      return
    }

    let cancelled = false
    setState((current) => ({ ...current, loading: true, error: null }))

    fetchGitHubActivity(config)
      .then((activity) => {
        if (cancelled) return
        setState({
          items: activity.items,
          commits: activity.commits,
          repoName: activity.repoName,
          live: true,
          loading: false,
          error: null,
        })
      })
      .catch((err) => {
        if (cancelled) return
        setState({
          ...demoState,
          error: describeGitHubError(err),
        })
      })

    return () => {
      cancelled = true
    }
  }, [config, active])

  return state
}
