import type { SyncStatus } from '../hooks/useGitHubTasks'
import type { ZoteroStatus } from '../hooks/useZoteroItems'

export type ConnectionTone = 'demo' | 'ok' | 'busy' | 'error'

export type ConnectionState = {
  label: string
  tone: ConnectionTone
  detail: string
}

export function describeConnection(
  githubStatus: SyncStatus,
  hasGitHub: boolean,
  zoteroStatus: ZoteroStatus,
  hasZotero: boolean,
): ConnectionState {
  if (!hasGitHub && !hasZotero) {
    return { label: '本地原型 · DEMO', tone: 'demo', detail: '目前使用演示数据' }
  }

  if (hasGitHub && hasZotero) {
    if (githubStatus === 'error' || zoteroStatus === 'error') {
      return { label: '数据源 · 有错误', tone: 'error', detail: 'GitHub 任务或 Zotero 文献读取失败' }
    }
    if (githubStatus === 'synced' && zoteroStatus === 'synced') {
      return { label: '数据源 · 已连接', tone: 'ok', detail: 'GitHub 任务与 Zotero 文献' }
    }
    return { label: '数据源 · 同步中', tone: 'busy', detail: '正在同步 GitHub 任务或 Zotero 文献' }
  }

  if (hasGitHub) {
    if (githubStatus === 'error') {
      return { label: 'GitHub · 同步失败', tone: 'error', detail: '任务同步失败' }
    }
    if (githubStatus === 'synced') {
      return { label: 'GitHub · 任务已同步', tone: 'ok', detail: '任务同步到私有仓库' }
    }
    return { label: 'GitHub · 同步中', tone: 'busy', detail: '正在验证或同步 GitHub 连接' }
  }

  if (zoteroStatus === 'error') {
    return { label: 'Zotero · 读取失败', tone: 'error', detail: '文献读取失败' }
  }
  if (zoteroStatus === 'synced') {
    return { label: 'Zotero · 文献已同步', tone: 'ok', detail: '文献从 Zotero 读取' }
  }
  return { label: 'Zotero · 读取中', tone: 'busy', detail: '正在读取 Zotero 文献' }
}
