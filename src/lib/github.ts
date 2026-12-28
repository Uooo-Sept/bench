import type {
  CommitItem,
  ExperimentItem,
  GitHubItem,
  PresentationItem,
  TaskItem,
} from '../data/demo'

export type GitHubConfig = {
  token: string
  /** Private repository that stores BENCH's writeable data. */
  dataRepo: string
  /** Optional repository whose Issues, PRs and commits are shown. Defaults to dataRepo. */
  codeRepo?: string
}

type Repo = {
  full_name: string
  name: string
  default_branch: string
  has_issues: boolean
  private: boolean
  permissions?: { push?: boolean }
}

type RepoContent = {
  type: string
  encoding: string
  content: string
  sha: string
}

type ApiLabel = {
  name: string
}

type ApiIssue = {
  number: number
  title: string
  state: 'open' | 'closed'
  updated_at: string
  comments: number
  labels: ApiLabel[]
  pull_request?: unknown
}

type ApiPull = {
  number: number
  title: string
  state: 'open' | 'closed'
  updated_at: string
  merged_at: string | null
  labels: ApiLabel[]
  draft?: boolean
  head: { ref: string }
  base: { ref: string }
}

type ApiCommit = {
  sha: string
  commit: {
    message: string
    author: { date: string }
  }
}

export type TasksFile = {
  version: number
  updatedAt: string
  tasks: TaskItem[]
}

export type ExperimentsFile = {
  version: number
  updatedAt: string
  experiments: ExperimentItem[]
}

export type PresentationsFile = {
  version: number
  updatedAt: string
  presentations: PresentationItem[]
}

export type GitHubActivity = {
  items: GitHubItem[]
  commits: CommitItem[]
  repoName: string
}

export class GitHubError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'GitHubError'
    this.status = status
  }
}

export function parseRepoName(repo: string) {
  const [owner, name, ...rest] = repo.trim().split('/')
  if (!owner || !name || rest.length) {
    throw new Error('仓库格式应为 owner/repo')
  }
  return { owner, name }
}

function repoPath(repo: string) {
  const { owner, name } = parseRepoName(repo)
  return `/repos/${owner}/${name}`
}

function encodeBase64(value: string) {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function decodeBase64(value: string) {
  const binary = atob(value.replace(/\n/g, ''))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

async function readErrorMessage(response: Response) {
  let message = `${response.status} ${response.statusText}`
  try {
    const body = (await response.json()) as { message?: string }
    if (body.message) message = body.message
  } catch {
    // Keep the HTTP status text if GitHub did not return a JSON body.
  }
  return message
}

async function githubFetch<T>(
  config: GitHubConfig,
  path: string,
  init?: RequestInit,
): Promise<T> {
  if (!config.token.trim()) {
    throw new GitHubError('还没有填写 GitHub Token', 401)
  }

  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${config.token.trim()}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init?.headers ?? {}),
    },
  })

  if (!response.ok) {
    throw new GitHubError(await readErrorMessage(response), response.status)
  }

  return (await response.json()) as T
}

export function describeGitHubError(error: unknown) {
  if (error instanceof GitHubError) {
    if (error.status === 401) return 'Token 无效或已过期。'
    if (error.status === 403) return 'GitHub 拒绝访问：可能是 Token 权限不足，或触发了限流。稍后可重试。'
    if (error.status === 404) return '找不到仓库，或 Token 没有该仓库的访问权限。'
    return `GitHub 返回 ${error.status}：${error.message}`
  }
  if (error instanceof Error) return error.message
  return '连接 GitHub 时发生未知错误。'
}

async function getRepo(config: GitHubConfig, repo: string) {
  return githubFetch<Repo>(config, repoPath(repo))
}

/** Checks that the token can see both repositories. Write access is verified by the first sync. */
export async function verifyGitHub(config: GitHubConfig) {
  if (!config.dataRepo.trim()) throw new Error('请填写私有数据仓库')
  parseRepoName(config.dataRepo)
  const dataRepo = await getRepo(config, config.dataRepo)
  if (!dataRepo.private) {
    throw new Error('数据仓库必须是私有仓库，避免任务和实验元数据公开。')
  }
  if (dataRepo.permissions?.push === false) {
    throw new Error('Token 缺少数据仓库的 Contents 写权限。')
  }
  const codeRepo = config.codeRepo?.trim() ? await getRepo(config, config.codeRepo) : dataRepo
  return {
    dataRepo: dataRepo.full_name,
    codeRepo: codeRepo.full_name,
    codeRepoName: codeRepo.name,
  }
}

export async function getTasksFile(config: GitHubConfig) {
  try {
    const file = await githubFetch<RepoContent>(
      config,
      `${repoPath(config.dataRepo)}/contents/tasks.json`,
    )
    if (file.type !== 'file' || file.encoding !== 'base64') {
      throw new Error('tasks.json 不是可读取的文本文件')
    }
    const parsed = JSON.parse(decodeBase64(file.content)) as Partial<TasksFile>
    return {
      sha: file.sha,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
    }
  } catch (error) {
    if (error instanceof GitHubError && error.status === 404) return null
    throw error
  }
}

export async function putTasksFile(
  config: GitHubConfig,
  tasks: TaskItem[],
  sha: string | undefined,
  message: string,
) {
  const payload: TasksFile = {
    version: 1,
    updatedAt: new Date().toISOString(),
    tasks,
  }
  const response = await githubFetch<{ content: { sha: string } }>(
    config,
    `${repoPath(config.dataRepo)}/contents/tasks.json`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        content: encodeBase64(JSON.stringify(payload, null, 2)),
        ...(sha ? { sha } : {}),
      }),
    },
  )
  return response.content.sha
}

function formatRelativeTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const now = new Date()
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  if (sameDay) {
    return new Intl.DateTimeFormat('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date)
  }
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  const sameYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  if (sameYesterday) {
    return `昨天 ${new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date)}`
  }
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function labelsOf(item: { labels: ApiLabel[] }) {
  return item.labels?.map((label) => label.name).filter(Boolean).join(' · ')
}

export async function fetchGitHubActivity(config: GitHubConfig): Promise<GitHubActivity> {
  const repo = config.codeRepo?.trim() || config.dataRepo
  const info = await getRepo(config, repo)
  const base = repoPath(repo)
  const [pulls, issues, commits] = await Promise.all([
    githubFetch<ApiPull[]>(config, `${base}/pulls?state=all&per_page=12&sort=updated&direction=desc`),
    info.has_issues
      ? githubFetch<ApiIssue[]>(config, `${base}/issues?state=all&per_page=24&sort=updated&direction=desc`)
      : Promise.resolve([]),
    githubFetch<ApiCommit[]>(config, `${base}/commits?per_page=8`),
  ])

  const prItems: GitHubItem[] = pulls.map((pull) => ({
    id: `pr-${pull.number}`,
    kind: 'PR',
    number: pull.number,
    title: pull.title,
    status: pull.merged_at ? 'merged' : pull.state === 'open' ? 'open' : 'closed',
    time: formatRelativeTime(pull.updated_at),
    meta: labelsOf(pull) || `${pull.head.ref} → ${pull.base.ref}`,
  }))

  const issueItems: GitHubItem[] = issues
    .filter((issue) => !issue.pull_request)
    .map((issue) => ({
      id: `issue-${issue.number}`,
      kind: 'Issue',
      number: issue.number,
      title: issue.title,
      status: issue.state === 'open' ? 'open' : 'closed',
      time: formatRelativeTime(issue.updated_at),
      meta: labelsOf(issue) || `${issue.comments} 条评论`,
    }))

  const commitItems: CommitItem[] = commits.map((commit) => ({
    hash: commit.sha.slice(0, 7),
    message: commit.commit.message.split('\n')[0],
    time: formatRelativeTime(commit.commit.author.date),
    files: '',
  }))

  return {
    items: [...prItems, ...issueItems],
    commits: commitItems,
    repoName: info.name,
  }
}

/**
 * Merges remote tasks into local tasks by id. A task with a newer updatedAt
 * wins. The workbench never hard-deletes a task yet, so union merging keeps
 * additions from both computers.
 */
export function mergeTasks(remote: TaskItem[], local: TaskItem[]) {
  const byId = new Map<string, TaskItem>()
  for (const task of remote) {
    if (task && typeof task.id === 'string') byId.set(task.id, task)
  }
  for (const task of local) {
    if (!task || typeof task.id !== 'string') continue
    const current = byId.get(task.id)
    if (!current) {
      byId.set(task.id, task)
      continue
    }
    const remoteTime = current.updatedAt ? Date.parse(current.updatedAt) : 0
    const localTime = task.updatedAt ? Date.parse(task.updatedAt) : 0
    if (localTime > remoteTime) byId.set(task.id, task)
  }
  return Array.from(byId.values())
}


/** Reads the private experiment log. Returns null when the file has not been created yet. */
export async function getExperimentsFile(config: GitHubConfig) {
  const file = await getJsonFile<Partial<ExperimentsFile>>(config, 'experiments.json')
  if (!file) return null
  return {
    sha: file.sha,
    experiments: Array.isArray(file.data.experiments) ? file.data.experiments : [],
    updatedAt:
      typeof file.data.updatedAt === 'string' ? file.data.updatedAt : undefined,
  }
}

export async function putExperimentsFile(
  config: GitHubConfig,
  experiments: ExperimentItem[],
  sha: string | undefined,
  message: string,
) {
  const payload: ExperimentsFile = {
    version: 1,
    updatedAt: new Date().toISOString(),
    experiments,
  }
  return putJsonFile(config, 'experiments.json', payload, sha, message)
}

/** Merge remote experiment metadata by run id; the newer updatedAt wins. */
export function mergeExperiments(remote: ExperimentItem[], local: ExperimentItem[]) {
  const byId = new Map<string, ExperimentItem>()
  for (const run of remote) {
    if (run && typeof run.id === 'string') byId.set(run.id, run)
  }
  for (const run of local) {
    if (!run || typeof run.id !== 'string') continue
    const current = byId.get(run.id)
    if (!current) {
      byId.set(run.id, run)
      continue
    }
    const remoteTime = current.updatedAt ? Date.parse(current.updatedAt) : 0
    const localTime = run.updatedAt ? Date.parse(run.updatedAt) : 0
    if (localTime > remoteTime) byId.set(run.id, run)
  }
  return Array.from(byId.values())
}

export async function getPresentationsFile(config: GitHubConfig) {
  const file = await getJsonFile<Partial<PresentationsFile>>(config, 'presentations.json')
  if (!file) return null
  return {
    sha: file.sha,
    presentations: Array.isArray(file.data.presentations) ? file.data.presentations : [],
    updatedAt:
      typeof file.data.updatedAt === 'string' ? file.data.updatedAt : undefined,
  }
}

export async function putPresentationsFile(
  config: GitHubConfig,
  presentations: PresentationItem[],
  sha: string | undefined,
  message: string,
) {
  const payload: PresentationsFile = {
    version: 1,
    updatedAt: new Date().toISOString(),
    presentations,
  }
  return putJsonFile(config, 'presentations.json', payload, sha, message)
}

/** Merge remote presentation metadata by record id; the newer updatedAt wins. */
export function mergePresentations(remote: PresentationItem[], local: PresentationItem[]) {
  const byId = new Map<string, PresentationItem>()
  for (const item of remote) {
    if (item && typeof item.id === 'string') byId.set(item.id, item)
  }
  for (const item of local) {
    if (!item || typeof item.id !== 'string') continue
    const current = byId.get(item.id)
    if (!current) {
      byId.set(item.id, item)
      continue
    }
    const remoteTime = current.updatedAt ? Date.parse(current.updatedAt) : 0
    const localTime = item.updatedAt ? Date.parse(item.updatedAt) : 0
    if (localTime > remoteTime) byId.set(item.id, item)
  }
  return Array.from(byId.values())
}

/** Generic JSON file helpers used for AI reports and other small data files. */
export async function getJsonFile<T>(config: GitHubConfig, path: string) {
  try {
    const file = await githubFetch<RepoContent>(
      config,
      `${repoPath(config.dataRepo)}/contents/${path}`,
    )
    if (file.type !== 'file' || file.encoding !== 'base64') {
      throw new Error(`${path} 不是可读取的文本文件`)
    }
    return {
      data: JSON.parse(decodeBase64(file.content)) as T,
      sha: file.sha,
    }
  } catch (error) {
    if (error instanceof GitHubError && error.status === 404) return null
    throw error
  }
}

export async function putJsonFile<T>(
  config: GitHubConfig,
  path: string,
  data: T,
  sha: string | undefined,
  message: string,
) {
  const response = await githubFetch<{ content: { sha: string } }>(
    config,
    `${repoPath(config.dataRepo)}/contents/${path}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        content: encodeBase64(JSON.stringify(data, null, 2)),
        ...(sha ? { sha } : {}),
      }),
    },
  )
  return response.content.sha
}
