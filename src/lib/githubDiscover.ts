import { GitHubError, type GitHubConfig } from './github'

export type DiscoveryCategory = 'workbench' | 'direction' | 'efficiency'

export type RepoPick = {
  id: number
  fullName: string
  owner: string
  name: string
  url: string
  description: string
  stars: number
  language: string
  topics: string[]
  updatedAt: string
  category: DiscoveryCategory
}

export type DiscoveryData = Record<DiscoveryCategory, RepoPick[]>

export type DiscoveryCategoryMeta = {
  id: DiscoveryCategory
  label: string
  blurb: string
  queries: string[]
}

export const DISCOVERY_CATEGORIES: DiscoveryCategoryMeta[] = [
  {
    id: 'workbench',
    label: '工作台',
    blurb: '知识管理 · 笔记 · 个人仪表盘',
    queries: [
      'topic:personal-dashboard',
      'topic:knowledge-management',
      'topic:note-taking',
    ],
  },
  {
    id: 'direction',
    label: '研究方向',
    blurb: 'Bacillus licheniformis · ecModel · 基因组尺度模型',
    queries: [
      '"Bacillus licheniformis" OR "enzyme-constrained" OR "genome-scale metabolic model"',
    ],
  },
  {
    id: 'efficiency',
    label: '研究效率',
    blurb: 'Zotero · 文献管理 · 科研工具',
    queries: ['topic:zotero', 'topic:research-tool'],
  },
]

export const RECOMMENDATIONS_PER_CATEGORY = 5

export const EMPTY_DISCOVERY: DiscoveryData = {
  workbench: [],
  direction: [],
  efficiency: [],
}

type SearchResponse = {
  items?: {
    id: number
    full_name: string
    name: string
    html_url: string
    description: string | null
    stargazers_count: number
    language: string | null
    topics?: string[]
    updated_at: string
    owner?: { login?: string }
  }[]
  message?: string
}

const SEARCH_ENDPOINT = 'https://api.github.com/search/repositories'

function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms))
}

async function requestSearch(query: string, token?: string) {
  const url = new URL(SEARCH_ENDPOINT)
  url.searchParams.set('q', query)
  url.searchParams.set('sort', 'stars')
  url.searchParams.set('order', 'desc')
  url.searchParams.set('per_page', '6')

  let response: Response
  let lastError: unknown
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      response = await fetch(url, {
        cache: 'no-store',
        signal: AbortSignal.timeout(25_000),
        headers: {
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })
      lastError = null
      break
    } catch (error) {
      lastError = error
      if (attempt === 0) await wait(500)
    }
  }
  if (!response!) throw lastError ?? new Error('GitHub 搜索请求失败')

  if (!response.ok) {
    let message = `${response.status} ${response.statusText}`
    try {
      const body = (await response.json()) as { message?: string }
      if (body.message) message = body.message
    } catch {
      // Keep the HTTP status when the body is not JSON.
    }
    throw new GitHubError(message, response.status)
  }

  const body = (await response.json()) as SearchResponse
  return body.items ?? []
}

async function searchQuery(query: string, token?: string) {
  try {
    return await requestSearch(query, token)
  } catch (error) {
    // Fine-grained tokens may not have the metadata scope used by search.
    // Public repository search still works without auth, so retry that way.
    if (
      token &&
      error instanceof GitHubError &&
      (error.status === 401 || error.status === 403)
    ) {
      return await requestSearch(query)
    }
    throw error
  }
}

function toPick(
  item: NonNullable<SearchResponse['items']>[number],
  category: DiscoveryCategory,
): RepoPick {
  return {
    id: item.id,
    fullName: item.full_name,
    owner: item.owner?.login ?? item.full_name.split('/')[0] ?? '',
    name: item.name,
    url: item.html_url,
    description: item.description?.trim() || '暂无描述',
    stars: item.stargazers_count,
    language: item.language ?? '',
    topics: item.topics ?? [],
    updatedAt: item.updated_at,
    category,
  }
}

export async function fetchGitHubDiscovery(
  config: GitHubConfig | null,
): Promise<DiscoveryData> {
  const token = config?.token.trim() || undefined

  const entries = await Promise.all(
    DISCOVERY_CATEGORIES.map(async (category) => {
      const lists = await Promise.all(
        category.queries.map((query) => searchQuery(query, token)),
      )
      const unique = new Map<number, RepoPick>()
      for (const item of lists.flat()) {
        if (!item || typeof item.id !== 'number') continue
        unique.set(item.id, toPick(item, category.id))
      }
      const picks = Array.from(unique.values()).sort((a, b) => b.stars - a.stars)
      return [category.id, picks.slice(0, RECOMMENDATIONS_PER_CATEGORY)] as const
    }),
  )

  return Object.fromEntries(entries) as DiscoveryData
}

export function formatStarCount(count: number) {
  if (count >= 1000) {
    const value = count / 1000
    return `${value.toFixed(count >= 10000 ? 0 : 1).replace(/\.0$/, '')}k`
  }
  return String(count)
}
