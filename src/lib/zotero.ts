import type { PaperItem } from '../data/demo'

export type ZoteroConfig = {
  userId: string
  apiKey: string
}

type ZoteroCreator = {
  creatorType?: string
  firstName?: string
  lastName?: string
  name?: string
}

type ZoteroTag = {
  tag: string
}

type ZoteroItemData = {
  key: string
  itemType: string
  title?: string
  creators?: ZoteroCreator[]
  date?: string
  dateAdded?: string
  tags?: ZoteroTag[]
  publicationTitle?: string
  proceedingsTitle?: string
  bookTitle?: string
  publisher?: string
  DOI?: string
  url?: string
  ISSN?: string
}

type ZoteroItem = {
  key: string
  version: number
  data: ZoteroItemData
}

const ITEM_TYPE_LABEL: Record<string, string> = {
  journalArticle: '期刊论文',
  conferencePaper: '会议论文',
  book: '专著',
  bookSection: '图书章节',
  thesis: '学位论文',
  preprint: '预印本',
  report: '报告',
  manuscript: '手稿',
  dataset: '数据集',
  webpage: '网页',
}

export class ZoteroError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ZoteroError'
    this.status = status
  }
}

export function describeZoteroError(error: unknown) {
  if (error instanceof ZoteroError) {
    if (error.status === 400) {
      if (/应为数字/.test(error.message)) {
        return 'User ID 只能填数字。请在 zotero.org/settings/keys 页面顶部复制数字 User ID；不要填用户名、邮箱或 API Key。'
      }
      return 'Zotero 拒绝了 User ID。请确认填的是 zotero.org/settings/keys 页面顶部那串数字，不是用户名或 group ID。'
    }
    if (error.status === 403) return 'Zotero API Key 无效，或这个 Key 没有读取个人库的权限。请到 zotero.org/settings/keys 新建 private key，在 Library access 中勾选 Read，保存后复制创建时显示的完整 API Key（不是列表里的 Key ID）。'
    if (error.status === 404) return '找不到这个 User ID。请确认填的是数字 User ID，并确认它属于你的 Zotero 账号。'
    if (error.status === 429) return 'Zotero 请求过于频繁，请稍后再试。'
    return `Zotero 返回 ${error.status}：${error.message}`
  }
  if (error instanceof Error) return error.message
  return '连接 Zotero 时发生未知错误。'
}

function yearOf(item: ZoteroItemData) {
  const fromDate = item.date?.match(/\b(19|20)\d{2}\b/)
  if (fromDate) return fromDate[0]
  const fromAdded = item.dateAdded?.slice(0, 4)
  return fromAdded || '—'
}

function namesOf(item: ZoteroItemData) {
  const names = (item.creators ?? [])
    .map((creator) => {
      if (creator.name) return creator.name
      return [creator.lastName, creator.firstName].filter(Boolean).join(' ')
    })
    .filter(Boolean)
  if (!names.length) return ''
  if (names.length === 1) return names[0]
  if (names.length === 2) return `${names[0]}, ${names[1]}`
  return `${names[0]} 等`
}

function statusOf(tags: string[]): PaperItem['status'] {
  if (tags.some((tag) => /^(已读|read)$/i.test(tag))) return '已读'
  if (tags.some((tag) => /^(在读|reading)$/i.test(tag))) return '在读'
  if (tags.some((tag) => /^(待读|to[ -]?read|unread)$/i.test(tag))) return '待读'
  return '未标记'
}

function isStatusTag(tag: string) {
  return /^(已读|read|在读|reading|待读|to[ -]?read|unread)$/i.test(tag)
}

function mapItem(item: ZoteroItem): PaperItem {
  const data = item.data
  const tags = (data.tags ?? []).map((tag) => tag.tag)
  const label = ITEM_TYPE_LABEL[data.itemType] ?? data.itemType
  const authors = namesOf(data)
  const firstThemeTag = tags.find((tag) => !isStatusTag(tag)) ?? label
  const journal =
    data.publicationTitle?.trim() ||
    data.proceedingsTitle?.trim() ||
    data.bookTitle?.trim() ||
    data.publisher?.trim() ||
    ''

  return {
    id: item.key,
    year: yearOf(data),
    type: label,
    title: data.title?.trim() || '未命名条目',
    meta: authors ? `${label} · ${authors}` : label,
    tag: firstThemeTag,
    status: statusOf(tags),
    ...(data.DOI?.trim() ? { doi: data.DOI.trim() } : {}),
    ...(data.url?.trim() ? { url: data.url.trim() } : {}),
    ...(journal ? { journal } : {}),
    ...(data.ISSN?.trim() ? { issn: data.ISSN.trim() } : {}),
  }
}

async function readError(response: Response) {
  let message = `${response.status} ${response.statusText}`
  try {
    const body = (await response.json()) as { message?: string }
    if (body.message) message = body.message
  } catch {
    // Keep HTTP status text when the body is not JSON.
  }
  return message
}

export async function fetchZoteroItems(config: ZoteroConfig, limit = 25) {
  const userId = config.userId.trim()
  if (!/^\d+$/.test(userId)) {
    throw new ZoteroError('Zotero 用户 ID 应为数字', 400)
  }
  if (!config.apiKey.trim()) {
    throw new ZoteroError('还没有填写 Zotero API Key', 401)
  }

  const response = await fetch(
    `https://api.zotero.org/users/${encodeURIComponent(userId)}/items/top?format=json&limit=${limit}&sort=dateAdded&direction=desc`,
    {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'Zotero-API-Key': config.apiKey.trim(),
        'Zotero-API-Version': '3',
      },
    },
  )
  if (!response.ok) throw new ZoteroError(await readError(response), response.status)
  const items = (await response.json()) as ZoteroItem[]
  return items
    .filter((item) => item.data.itemType !== 'note' && item.data.itemType !== 'attachment')
    .map(mapItem)
}

export async function verifyZotero(config: ZoteroConfig) {
  await fetchZoteroItems(config, 1)
  return true
}
