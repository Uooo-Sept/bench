import type {
  CommitItem,
  ExperimentItem,
  FeedItem,
  GitHubItem,
  PaperItem,
} from '../data/demo'
import { feed as demoFeed } from '../data/demo'
import { dateKey, type InsightStore } from './ai'

export type OverviewInput = {
  hasGitHub: boolean
  githubLoading: boolean
  githubLive: boolean
  githubError: string | null
  githubItems: GitHubItem[]
  commits: CommitItem[]
  experiments: ExperimentItem[]
  hasZotero: boolean
  zoteroStatus: 'demo' | 'connecting' | 'synced' | 'error'
  papers: PaperItem[]
  hasAI: boolean
  insights: InsightStore
  now?: Date
}

export type EvidenceItem = {
  label: string
  title: string
  meta: string
  href: string
}

const demoEvidence: EvidenceItem[] = [
  {
    label: '实验',
    title: 'F-2026-12-24 · 离线发酵数据',
    meta: 'μmax 拟合中 · CSV 42.6 MB',
    href: '#/experiments',
  },
  {
    label: 'GitHub',
    title: 'PR #18 · Add μmax fitting workflow',
    meta: '等待审阅 · 1 条评论',
    href: '#/github',
  },
  {
    label: '文献',
    title: '发酵过程生长速率拟合与参数估计',
    meta: 'Zotero · 待读',
    href: '#/literature',
  },
  {
    label: '手稿',
    title: '下一份论文 · 位置已预留',
    meta: 'Word · 尚未开始',
    href: '#/manuscript',
  },
]

function runSortKey(run: ExperimentItem) {
  return /^F-\d{4}-\d{2}-\d{2}/.exec(run.id)?.[0] ?? run.date
}

function realRuns(input: OverviewInput) {
  return input.experiments
    .filter((run) => !run.sample)
    .sort((a, b) => runSortKey(b).localeCompare(runSortKey(a)))
}

function hasAnyRealSource(input: OverviewInput) {
  return (
    input.hasGitHub ||
    input.hasZotero ||
    input.hasAI ||
    Boolean(input.insights.daily || input.insights.weekly) ||
    realRuns(input).length > 0
  )
}

function githubStatus(status: GitHubItem['status']) {
  if (status === 'open') return '待处理'
  if (status === 'merged') return '已合并'
  return '已关闭'
}

function isoTime(value: string, now: Date) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  return sameDay
    ? new Intl.DateTimeFormat('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(date)
    : new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit' }).format(date)
}

function githubFeed(input: OverviewInput): FeedItem {
  const item = input.githubLive ? input.githubItems[0] : undefined
  const commit = input.githubLive ? input.commits[0] : undefined

  if (input.githubError) {
    return {
      id: 'feed-github',
      source: 'GitHub',
      time: '—',
      title: 'GitHub 动态读取失败',
      meta: '在 GitHub 页查看错误',
    }
  }
  if (input.githubLoading && !item && !commit) {
    return {
      id: 'feed-github',
      source: 'GitHub',
      time: '…',
      title: 'GitHub 动态读取中',
      meta: 'Issues / PR / commits',
    }
  }
  if (item) {
    return {
      id: 'feed-github',
      source: 'GitHub',
      time: item.time,
      title: `${item.kind} #${item.number} · ${item.title}`,
      meta: item.meta || githubStatus(item.status),
    }
  }
  if (commit) {
    return {
      id: 'feed-github',
      source: 'GitHub',
      time: commit.time,
      title: `提交 ${commit.hash} · ${commit.message}`,
      meta: '最近提交',
    }
  }
  return {
    id: 'feed-github',
    source: 'GitHub',
    time: '—',
    title: 'GitHub 暂无新动态',
    meta: 'Issues / PR / commits 均为空',
  }
}

function experimentFeed(input: OverviewInput): FeedItem {
  const run = realRuns(input)[0]
  if (run) {
    return {
      id: 'feed-experiment',
      source: '数据',
      time: run.date,
      title: `${run.id} · ${run.status}`,
      meta: `${run.file || '未关联 CSV'}${run.size ? ` · ${run.size}` : ''}`,
    }
  }
  return {
    id: 'feed-experiment',
    source: '数据',
    time: '—',
    title: '还没有真实实验记录',
    meta: '在实验簿里记录第一条运行',
  }
}

function zoteroFeed(input: OverviewInput): FeedItem {
  if (input.zoteroStatus === 'connecting') {
    return {
      id: 'feed-zotero',
      source: 'Zotero',
      time: '…',
      title: 'Zotero 文献读取中',
      meta: '最近入库的顶层条目',
    }
  }
  if (input.zoteroStatus === 'error') {
    return {
      id: 'feed-zotero',
      source: 'Zotero',
      time: '—',
      title: 'Zotero 文献读取失败',
      meta: '在连接面板检查 API Key',
    }
  }
  const paper = input.zoteroStatus === 'synced' ? input.papers[0] : undefined
  if (paper) {
    return {
      id: 'feed-zotero',
      source: 'Zotero',
      time: paper.year,
      title: paper.title,
      meta: `${paper.status} · ${paper.tag}`,
    }
  }
  return {
    id: 'feed-zotero',
    source: 'Zotero',
    time: '—',
    title: 'Zotero 暂无顶层文献',
    meta: '最近 25 条为空',
  }
}

function aiFeed(input: OverviewInput, now: Date): FeedItem | null {
  if (input.insights.daily?.date === dateKey(now)) {
    return {
      id: 'feed-ai',
      source: 'AI',
      time: isoTime(input.insights.daily.generatedAt, now),
      title: 'AI 今日摘要已生成',
      meta: input.insights.daily.text,
    }
  }
  if (input.insights.weekly) {
    return {
      id: 'feed-ai',
      source: 'AI',
      time: input.insights.weekly.generatedAt,
      title: `AI 周报 · ${input.insights.weekly.title}`,
      meta: `${input.insights.weekly.span} · 已生成`,
    }
  }
  if (input.hasAI) {
    return {
      id: 'feed-ai',
      source: 'AI',
      time: '—',
      title: 'AI 摘要尚未生成',
      meta: '在今日页点击生成',
    }
  }
  return null
}

export function buildLatestFeed(input: OverviewInput): FeedItem[] {
  if (!hasAnyRealSource(input)) return demoFeed
  const now = input.now ?? new Date()
  const items: FeedItem[] = []

  if (input.hasGitHub) items.push(githubFeed(input))
  items.push(experimentFeed(input))
  if (input.hasZotero) items.push(zoteroFeed(input))
  const ai = aiFeed(input, now)
  if (ai) items.push(ai)

  return items.length ? items : demoFeed
}

export function buildResearchEvidence(input: OverviewInput): EvidenceItem[] {
  if (!hasAnyRealSource(input)) return demoEvidence
  const items: EvidenceItem[] = []
  const run = realRuns(input)[0]

  items.push(
    run
      ? {
          label: '实验',
          title: `${run.id} · 离线发酵数据`,
          meta: `${run.status}${run.size ? ` · CSV ${run.size}` : ''}`,
          href: '#/experiments',
        }
      : {
          label: '实验',
          title: '还没有实验记录',
          meta: '在实验簿里记录第一条运行',
          href: '#/experiments',
        },
  )

  if (input.hasGitHub) {
    const item = input.githubLive ? input.githubItems[0] : undefined
    const commit = input.githubLive ? input.commits[0] : undefined
    items.push(
      item
        ? {
            label: 'GitHub',
            title: `${item.kind} #${item.number} · ${item.title}`,
            meta: `${githubStatus(item.status)}${item.meta ? ` · ${item.meta}` : ''}`,
            href: '#/github',
          }
        : commit
          ? {
              label: 'GitHub',
              title: `提交 ${commit.hash} · ${commit.message}`,
              meta: '最近提交',
              href: '#/github',
            }
          : {
              label: 'GitHub',
              title: input.githubError
                ? 'GitHub 动态读取失败'
                : input.githubLoading
                  ? 'GitHub 动态读取中'
                  : 'GitHub 暂无 Issues / PR',
              meta: '在 GitHub 页查看仓库',
              href: '#/github',
            },
    )
  }

  if (input.hasZotero) {
    const paper = input.zoteroStatus === 'synced' ? input.papers[0] : undefined
    items.push(
      paper
        ? {
            label: '文献',
            title: paper.title,
            meta: `${paper.status} · ${paper.meta}`,
            href: '#/literature',
          }
        : {
            label: '文献',
            title:
              input.zoteroStatus === 'error'
                ? 'Zotero 读取失败'
                : input.zoteroStatus === 'connecting'
                  ? 'Zotero 文献读取中'
                  : 'Zotero 暂无顶层文献',
            meta: '在连接面板查看 Zotero',
            href: '#/literature',
          },
    )
  }

  items.push({
    label: '手稿',
    title: '下一份论文 · 位置已预留',
    meta: 'Word · 尚未开始',
    href: '#/manuscript',
  })

  return items.length ? items : demoEvidence
}
