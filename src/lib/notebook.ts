export type NotebookData = {
  text: string
  updatedAt?: string
}

export const defaultNotebook: NotebookData = {
  text: '',
}

export function normalizeNotebook(value: unknown): NotebookData | null {
  if (!value || typeof value !== 'object') return null
  const input = value as { text?: unknown; updatedAt?: unknown }
  if (typeof input.text !== 'string') return null
  return {
    text: input.text,
    ...(typeof input.updatedAt === 'string' ? { updatedAt: input.updatedAt } : {}),
  }
}
