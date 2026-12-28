export type NotificationConfig = {
  version: number
  enabled: boolean
  ntfyTopic: string
  reminderTime: string
  timezone: string
  updatedAt?: string
}

export const DEFAULT_NOTIFICATION_CONFIG: NotificationConfig = {
  version: 1,
  enabled: true,
  ntfyTopic: '',
  reminderTime: '08:00',
  timezone: 'Asia/Shanghai',
}

export function normalizeNotificationConfig(value: unknown): NotificationConfig {
  if (!value || typeof value !== 'object') return { ...DEFAULT_NOTIFICATION_CONFIG }
  const input = value as Partial<NotificationConfig>
  return {
    version: typeof input.version === 'number' ? input.version : 1,
    enabled: typeof input.enabled === 'boolean' ? input.enabled : true,
    ntfyTopic: typeof input.ntfyTopic === 'string' ? input.ntfyTopic : '',
    reminderTime:
      typeof input.reminderTime === 'string'
        ? input.reminderTime
        : DEFAULT_NOTIFICATION_CONFIG.reminderTime,
    timezone:
      typeof input.timezone === 'string'
        ? input.timezone
        : DEFAULT_NOTIFICATION_CONFIG.timezone,
    ...(typeof input.updatedAt === 'string' ? { updatedAt: input.updatedAt } : {}),
  }
}

export function generateNtfyTopic() {
  const bytes = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    crypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }
  const token = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `bench-${token}`
}

export function ntfyTopicUrl(topic: string) {
  return `https://ntfy.sh/${encodeURIComponent(topic.trim())}`
}

