import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Bell,
  ExternalLink,
  Github,
  KeyRound,
  LibraryBig,
  Lock,
  Palette,
  Sparkles,
  X,
} from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import type { SyncStatus } from '../hooks/useGitHubTasks'
import type { ZoteroStatus } from '../hooks/useZoteroItems'
import { overlayOptics } from '../glass'
import { describeGitHubError, type GitHubConfig } from '../lib/github'
import { describeZoteroError, type ZoteroConfig } from '../lib/zotero'
import {
  DEFAULT_AI_ENDPOINT,
  DEFAULT_AI_MODEL,
  describeAIError,
  type AIConfig,
} from '../lib/ai'
import {
  generateNtfyTopic,
  ntfyTopicUrl,
  type NotificationConfig,
} from '../lib/notifications'
import type { PaletteId, ThemeMode } from '../lib/themes'
import { ThemeChooser } from './ThemeChooser'

type SettingsPanelProps = {
  open: boolean
  onClose: () => void
  githubConfig: GitHubConfig | null
  githubStatus: SyncStatus
  githubError: string | null
  onConnectGitHub: (config: GitHubConfig) => Promise<void>
  onDisconnectGitHub: () => void
  zoteroConfig: ZoteroConfig | null
  zoteroStatus: ZoteroStatus
  zoteroError: string | null
  onConnectZotero: (config: ZoteroConfig) => Promise<void>
  onDisconnectZotero: () => void
  aiConfig: AIConfig | null
  onSaveAI: (config: AIConfig) => Promise<void>
  onClearAI: () => void
  notificationConfig: NotificationConfig
  notificationError: string | null
  onSaveNotification: (config: NotificationConfig) => Promise<void>
  themeMode: ThemeMode
  themePalette: PaletteId
  onThemeModeChange: (mode: ThemeMode) => void
  onThemePaletteChange: (palette: PaletteId) => void
  activeTab: SettingsTab
  onTabChange: (tab: SettingsTab) => void
}

export type SettingsTab = 'github' | 'zotero' | 'ai' | 'reminder' | 'theme'
type Tone = 'ok' | 'error' | 'demo' | 'busy'

const githubStatusText: Record<SyncStatus, string> = {
  demo: '未连接 · 演示数据',
  connecting: '正在验证连接…',
  syncing: '正在同步任务…',
  synced: '已连接 · 任务已同步',
  error: '已连接 · 同步失败',
}

const zoteroStatusText: Record<ZoteroStatus, string> = {
  demo: '未连接 · 演示数据',
  connecting: '正在读取文献…',
  synced: '已连接 · 文献已读取',
  error: '已连接 · 读取失败',
}

const aiStatusText = {
  demo: '未配置 · 使用演示文本',
  saved: '已配置 · 用于今日摘要与周报',
}

function toneOf(status: SyncStatus | ZoteroStatus): Tone {
  if (status === 'synced') return 'ok'
  if (status === 'error') return 'error'
  if (status === 'demo') return 'demo'
  return 'busy'
}

export function SettingsPanel(props: SettingsPanelProps) {
  const {
    open,
    onClose,
    githubConfig,
    githubStatus,
    githubError,
    onConnectGitHub,
    zoteroConfig,
    zoteroStatus,
    zoteroError,
    onConnectZotero,
    onDisconnectZotero,
    aiConfig,
    onSaveAI,
    onClearAI,
    notificationConfig,
    notificationError,
    onSaveNotification,
    themeMode,
    themePalette,
    onThemeModeChange,
    onThemePaletteChange,
    activeTab,
    onTabChange,
  } = props

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => {
      document
        .querySelector<HTMLInputElement>('.settings-panel .settings__field input')
        ?.focus()
    }, 60)
    return () => window.clearTimeout(timer)
  }, [open, activeTab])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => {
      document
        .getElementById(`settings-tab-${activeTab}`)
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [open, activeTab])

  if (!open) return null

  const connectGitHub = async (config: GitHubConfig) => {
    await onConnectGitHub(config)
    onClose()
  }

  const connectZotero = async (config: ZoteroConfig) => {
    await onConnectZotero(config)
    onClose()
  }

  const saveAI = async (config: AIConfig) => {
    await onSaveAI(config)
    onClose()
  }

  return createPortal(
    <div
      className="settings-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <GlassSurface
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="settings-panel"
        cornerRadius={30}
        optics={overlayOptics}
        elasticity={0.04}
        highlightIntensity={0.9}
      >
        <div className="settings">
          <header className="settings__head">
            <div>
              <p className="eyebrow">SOURCES / AI / THEME</p>
              <h2 id="settings-title">设置</h2>
            </div>
            <button className="settings__close" type="button" onClick={onClose} aria-label="关闭设置">
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <div className="settings__tabs" role="tablist" aria-label="数据源、AI、提醒与主题">
            <button
              id="settings-tab-github"
              type="button"
              role="tab"
              aria-selected={activeTab === 'github'}
              aria-controls="settings-github"
              className={`settings__tab${activeTab === 'github' ? ' is-active' : ''}`}
              onClick={() => onTabChange('github')}
            >
              <Github size={15} strokeWidth={1.7} aria-hidden="true" />
              GitHub
              <span>
                {githubConfig ? (
                  <span className="status-dot" data-tone={toneOf(githubStatus)} aria-hidden="true" />
                ) : null}
              </span>
            </button>
            <button
              id="settings-tab-zotero"
              type="button"
              role="tab"
              aria-selected={activeTab === 'zotero'}
              aria-controls="settings-zotero"
              className={`settings__tab${activeTab === 'zotero' ? ' is-active' : ''}`}
              onClick={() => onTabChange('zotero')}
            >
              <LibraryBig size={15} strokeWidth={1.7} aria-hidden="true" />
              Zotero
              <span>
                {zoteroConfig ? (
                  <span className="status-dot" data-tone={toneOf(zoteroStatus)} aria-hidden="true" />
                ) : null}
              </span>
            </button>
            <button
              id="settings-tab-ai"
              type="button"
              role="tab"
              aria-selected={activeTab === 'ai'}
              aria-controls="settings-ai"
              className={`settings__tab${activeTab === 'ai' ? ' is-active' : ''}`}
              onClick={() => onTabChange('ai')}
            >
              <Sparkles size={15} strokeWidth={1.7} aria-hidden="true" />
              AI
              <span>
                {aiConfig ? (
                  <span className="status-dot" data-tone="ok" aria-hidden="true" />
                ) : null}
              </span>
            </button>
            <button
              id="settings-tab-reminder"
              type="button"
              role="tab"
              aria-selected={activeTab === 'reminder'}
              aria-controls="settings-reminder"
              className={`settings__tab${activeTab === 'reminder' ? ' is-active' : ''}`}
              onClick={() => onTabChange('reminder')}
            >
              <Bell size={15} strokeWidth={1.7} aria-hidden="true" />
              提醒
              <span>
                {notificationConfig.enabled && notificationConfig.ntfyTopic ? (
                  <span className="status-dot" data-tone="ok" aria-hidden="true" />
                ) : null}
              </span>
            </button>
            <button
              id="settings-tab-theme"
              type="button"
              role="tab"
              aria-selected={activeTab === 'theme'}
              aria-controls="settings-theme"
              className={`settings__tab${activeTab === 'theme' ? ' is-active' : ''}`}
              onClick={() => onTabChange('theme')}
            >
              <Palette size={15} strokeWidth={1.7} aria-hidden="true" />
              主题
            </button>
          </div>

          {activeTab === 'github' ? (
            <GitHubForm
              role="tabpanel"
              id="settings-github"
              aria-labelledby="settings-tab-github"
              config={githubConfig}
              status={githubStatus}
              error={githubError}
              onConnect={connectGitHub}
              onDisconnect={() => {
                props.onDisconnectGitHub()
                onClose()
              }}
            />
          ) : activeTab === 'zotero' ? (
            <ZoteroForm
              role="tabpanel"
              id="settings-zotero"
              aria-labelledby="settings-tab-zotero"
              config={zoteroConfig}
              status={zoteroStatus}
              error={zoteroError}
              onConnect={connectZotero}
              onDisconnect={() => {
                onDisconnectZotero()
                onClose()
              }}
            />
          ) : activeTab === 'ai' ? (
            <AIForm
              role="tabpanel"
              id="settings-ai"
              aria-labelledby="settings-tab-ai"
              config={aiConfig}
              onSave={saveAI}
              onClear={() => {
                onClearAI()
                onClose()
              }}
            />
          ) : activeTab === 'reminder' ? (
            <ReminderForm
              role="tabpanel"
              id="settings-reminder"
              aria-labelledby="settings-tab-reminder"
              config={notificationConfig}
              githubConnected={Boolean(githubConfig)}
              error={notificationError}
              onSave={onSaveNotification}
            />
          ) : (
            <section
              className="settings__body"
              role="tabpanel"
              id="settings-theme"
              aria-labelledby="settings-tab-theme"
            >
              <ThemeChooser
                mode={themeMode}
                palette={themePalette}
                onModeChange={onThemeModeChange}
                onPaletteChange={onThemePaletteChange}
              />
            </section>
          )}
        </div>
      </GlassSurface>
    </div>,
    document.body,
  )
}

type GitHubFormProps = {
  role: 'tabpanel'
  id: string
  'aria-labelledby': string
  config: GitHubConfig | null
  status: SyncStatus
  error: string | null
  onConnect: (config: GitHubConfig) => Promise<void>
  onDisconnect: () => void
}

function GitHubForm({
  role,
  id,
  'aria-labelledby': ariaLabelledBy,
  config,
  status,
  error: syncError,
  onConnect,
  onDisconnect,
}: GitHubFormProps) {
  const [dataRepo, setDataRepo] = useState(config?.dataRepo ?? '')
  const [codeRepo, setCodeRepo] = useState(config?.codeRepo ?? '')
  const [token, setToken] = useState(config?.token ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onConnect({
        token: token.trim(),
        dataRepo: dataRepo.trim(),
        codeRepo: codeRepo.trim() || undefined,
      })
    } catch (err) {
      setError(describeGitHubError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="settings__body" role={role} id={id} aria-labelledby={ariaLabelledBy}>
      <p className="settings__lede">
        应用页公开，实验与任务数据放在你的私有仓库。你不需要使用 Git 命令。
        示例任务只在本机显示，不会写入仓库；真实任务会与已有数据合并。
      </p>

      <form className="settings__form" onSubmit={submit}>
        <label className="settings__field">
          <span className="settings__label">私有数据仓库</span>
          <input
            value={dataRepo}
            onChange={(event) => setDataRepo(event.target.value)}
            placeholder="yourname/bench-data"
            autoComplete="off"
            spellCheck={false}
            required
          />
        </label>

        <label className="settings__field">
          <span className="settings__label">
            代码仓库 <span>可选 · Issues / PR</span>
          </span>
          <input
            value={codeRepo}
            onChange={(event) => setCodeRepo(event.target.value)}
            placeholder="yourname/licheniformis-ecmodel"
            autoComplete="off"
            spellCheck={false}
          />
        </label>

        <label className="settings__field">
          <span className="settings__label">
            Fine-grained token <span>只保存在此浏览器</span>
          </span>
          <input
            type="password"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            placeholder="github_pat_…"
            autoComplete="off"
            spellCheck={false}
            required
          />
        </label>

        <div className="settings__permissions">
          <KeyRound size={14} strokeWidth={1.7} aria-hidden="true" />
          <span>Contents：读写；Issues、Pull requests、Metadata：只读。</span>
        </div>

        {error ? <p className="settings__error">{error}</p> : null}
        {!error && config && syncError ? (
          <p className="settings__error">同步失败：{syncError}</p>
        ) : null}

        <div className="settings__actions">
          <button className="settings__primary" type="submit" disabled={busy}>
            <span className="status-dot status-dot--button" data-tone={toneOf(status)} />
            {busy ? '验证中…' : config ? '更新连接' : '保存并连接'}
          </button>
          {config ? (
            <button className="settings__secondary" type="button" onClick={onDisconnect}>
              断开
            </button>
          ) : null}
          <span className="settings__status">
            <span className="status-dot" data-tone={toneOf(status)} />
            {githubStatusText[status]}
          </span>
        </div>
      </form>

      <footer className="settings__foot">
        <a
          className="settings__token-link"
          href="https://github.com/settings/personal-access-tokens/new"
          target="_blank"
          rel="noreferrer"
        >
          创建 fine-grained token
          <ExternalLink size={13} strokeWidth={1.7} aria-hidden="true" />
        </a>
        <a
          className="settings__token-link"
          href="https://github.com/Uooo-Sept/bench/blob/main/docs/GITHUB_RECOMMENDATIONS.md"
          target="_blank"
          rel="noreferrer"
        >
          GitHub 推荐说明
          <ExternalLink size={13} strokeWidth={1.7} aria-hidden="true" />
        </a>
        <span>
          <Lock size={12} strokeWidth={1.7} aria-hidden="true" />
          Token 仅存于此浏览器
        </span>
      </footer>
    </section>
  )
}

type ZoteroFormProps = {
  role: 'tabpanel'
  id: string
  'aria-labelledby': string
  config: ZoteroConfig | null
  status: ZoteroStatus
  error: string | null
  onConnect: (config: ZoteroConfig) => Promise<void>
  onDisconnect: () => void
}

function ZoteroForm({
  role,
  id,
  'aria-labelledby': ariaLabelledBy,
  config,
  status,
  error: syncError,
  onConnect,
  onDisconnect,
}: ZoteroFormProps) {
  const [userId, setUserId] = useState(config?.userId ?? '')
  const [apiKey, setApiKey] = useState(config?.apiKey ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onConnect({ userId: userId.trim(), apiKey: apiKey.trim() })
    } catch (err) {
      setError(describeZoteroError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="settings__body" role={role} id={id} aria-labelledby={ariaLabelledBy}>
      <p className="settings__lede">
        读取 Zotero 云同步里的最近 25 条文献。只读权限即可，不会修改 Zotero 里的内容。
      </p>

      <form className="settings__form" onSubmit={submit}>
        <label className="settings__field">
          <span className="settings__label">
            Zotero 用户 ID <span>只填数字 · 不是用户名或邮箱</span>
          </span>
          <input
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            placeholder="1234567"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            required
          />
        </label>

        <label className="settings__field">
          <span className="settings__label">
            API Key <span>只保存在此浏览器</span>
          </span>
          <input
            type="password"
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
            placeholder="Zotero 设置里的 API Key"
            autoComplete="off"
            spellCheck={false}
            required
          />
        </label>

        <div className="settings__permissions">
          <LibraryBig size={14} strokeWidth={1.7} aria-hidden="true" />
          <span>创建 Key 时勾选 Allow library access → Read；不需要 Zotero 文件存储权限。</span>
        </div>

        {error ? <p className="settings__error">{error}</p> : null}
        {!error && config && syncError ? (
          <p className="settings__error">文献读取失败：{syncError}</p>
        ) : null}

        <div className="settings__actions">
          <button className="settings__primary" type="submit" disabled={busy}>
            <span className="status-dot status-dot--button" data-tone={toneOf(status)} />
            {busy ? '验证中…' : config ? '更新连接' : '保存并连接'}
          </button>
          {config ? (
            <button className="settings__secondary" type="button" onClick={onDisconnect}>
              断开
            </button>
          ) : null}
          <span className="settings__status">
            <span className="status-dot" data-tone={toneOf(status)} />
            {zoteroStatusText[status]}
          </span>
        </div>
      </form>

      <footer className="settings__foot">
        <a
          className="settings__token-link"
          href="https://www.zotero.org/settings/keys"
          target="_blank"
          rel="noreferrer"
        >
          打开 Zotero API 设置
          <ExternalLink size={13} strokeWidth={1.7} aria-hidden="true" />
        </a>
        <span>
          <Lock size={12} strokeWidth={1.7} aria-hidden="true" />
          API Key 仅存于此浏览器
        </span>
      </footer>
    </section>
  )
}

type AIFormProps = {
  role: 'tabpanel'
  id: string
  'aria-labelledby': string
  config: AIConfig | null
  onSave: (config: AIConfig) => Promise<void>
  onClear: () => void
}

function AIForm({
  role,
  id,
  'aria-labelledby': ariaLabelledBy,
  config,
  onSave,
  onClear,
}: AIFormProps) {
  const [endpoint, setEndpoint] = useState(config?.endpoint ?? DEFAULT_AI_ENDPOINT)
  const [model, setModel] = useState(config?.model ?? DEFAULT_AI_MODEL)
  const [apiKey, setApiKey] = useState(config?.apiKey ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const next = { endpoint: endpoint.trim(), model: model.trim(), apiKey: apiKey.trim() }
      new URL(next.endpoint)
      await onSave(next)
    } catch (err) {
      setError(describeAIError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="settings__body" role={role} id={id} aria-labelledby={ariaLabelledBy}>
      <p className="settings__lede">
        生成今日摘要和周报。默认走 DeepSeek 的 OpenAI 兼容接口，也可以换成其他兼容端点。
      </p>

      <form className="settings__form" onSubmit={submit}>
        <label className="settings__field">
          <span className="settings__label">API Endpoint</span>
          <input
            value={endpoint}
            onChange={(event) => setEndpoint(event.target.value)}
            placeholder="https://api.deepseek.com/chat/completions"
            autoComplete="off"
            spellCheck={false}
            required
          />
        </label>

        <label className="settings__field">
          <span className="settings__label">Model</span>
          <input
            value={model}
            onChange={(event) => setModel(event.target.value)}
            placeholder="deepseek-chat"
            autoComplete="off"
            spellCheck={false}
            required
          />
        </label>

        <label className="settings__field">
          <span className="settings__label">
            API Key <span>本地模型可留空</span>
          </span>
          <input
            type="password"
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
            placeholder="sk-…"
            autoComplete="off"
            spellCheck={false}
          />
        </label>

        <div className="settings__permissions">
          <Sparkles size={14} strokeWidth={1.7} aria-hidden="true" />
          <span>生成时会把任务、GitHub 动态、实验记录与 Zotero 元数据发送到该端点，费用由服务商收取。</span>
        </div>

        {error ? <p className="settings__error">{error}</p> : null}

        <div className="settings__actions">
          <button className="settings__primary" type="submit" disabled={busy}>
            <span className="status-dot status-dot--button" data-tone={config ? 'ok' : 'demo'} />
            {busy ? '保存中…' : config ? '更新 AI 设置' : '保存 AI 设置'}
          </button>
          {config ? (
            <button className="settings__secondary" type="button" onClick={onClear}>
              清除
            </button>
          ) : null}
          <span className="settings__status">
            <span className="status-dot" data-tone={config ? 'ok' : 'demo'} />
            {aiStatusText[config ? 'saved' : 'demo']}
          </span>
        </div>
      </form>

      <footer className="settings__foot">
        <a
          className="settings__token-link"
          href="https://platform.deepseek.com/api_keys"
          target="_blank"
          rel="noreferrer"
        >
          获取 DeepSeek API Key
          <ExternalLink size={13} strokeWidth={1.7} aria-hidden="true" />
        </a>
        <span>
          <Lock size={12} strokeWidth={1.7} aria-hidden="true" />
          API Key 仅存于此浏览器
        </span>
      </footer>
    </section>
  )
}

type ReminderFormProps = {
  role: 'tabpanel'
  id: string
  'aria-labelledby': string
  config: NotificationConfig
  githubConnected: boolean
  error: string | null
  onSave: (config: NotificationConfig) => Promise<void>
}

function ReminderForm({
  role,
  id,
  'aria-labelledby': ariaLabelledBy,
  config,
  githubConnected,
  error: remoteError,
  onSave,
}: ReminderFormProps) {
  const [enabled, setEnabled] = useState(config.enabled)
  const [topic, setTopic] = useState(config.ntfyTopic)
  const [busy, setBusy] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    setEnabled(config.enabled)
    setTopic(config.ntfyTopic)
  }, [config])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLocalError(null)
    setNotice(null)
    const clean = topic.trim()
    if (enabled && !clean) {
      setLocalError('启用提醒需要一个 ntfy 主题。可以点“生成随机主题”。')
      return
    }
    if (!githubConnected) {
      setLocalError('请先连接 GitHub 私有数据仓库；提醒由 BENCH 的 GitHub Actions 排期发送。')
      return
    }

    setBusy(true)
    try {
      await onSave({
        ...config,
        enabled,
        ntfyTopic: clean,
      })
      setNotice('已保存到私有数据仓库。')
    } catch (err) {
      setLocalError(describeGitHubError(err))
    } finally {
      setBusy(false)
    }
  }

  const cleanTopic = topic.trim()
  const isReady = Boolean(config.enabled && config.ntfyTopic)
  const statusText = !githubConnected
    ? '未连接 GitHub · 提醒不会发送'
    : !config.enabled
      ? '提醒已关闭'
      : config.ntfyTopic
        ? '已保存 · 每天 08:00 Asia/Shanghai'
        : '未设置主题'

  return (
    <section className="settings__body" role={role} id={id} aria-labelledby={ariaLabelledBy}>
      <p className="settings__lede">
        前一天晚上把第二天的待办加进 BENCH；任务或提醒设置变化时，BENCH 的 GitHub Actions 会把
        接下来三个早晨 08:00 的推送排到 ntfy。再次修改任务会替换队列。
      </p>

      <form className="settings__form" onSubmit={submit}>
        <label className="settings__toggle">
          <span>启用每日早间提醒</span>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
            aria-label="启用每日早间提醒"
          />
        </label>

        <label className="settings__field">
          <span className="settings__label">
            ntfy 主题 <span>随机长字符串更有私密性</span>
          </span>
          <div className="settings__topic-row">
            <input
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="bench-…"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              className="experiment-file-button"
              type="button"
              onClick={() => {
                setTopic(generateNtfyTopic())
                setNotice(null)
                setLocalError(null)
              }}
            >
              生成随机主题
            </button>
          </div>
        </label>

        {cleanTopic ? (
          <p className="settings__topic-link-row">
            <a
              className="settings__topic-link"
              href={ntfyTopicUrl(cleanTopic)}
              target="_blank"
              rel="noreferrer"
            >
              打开 ntfy 主题页
              <ExternalLink size={12} strokeWidth={1.7} aria-hidden="true" />
            </a>
            <span>修改主题后，手机 ntfy 需要重新订阅。</span>
          </p>
        ) : null}

        <div className="settings__permissions">
          <Bell size={14} strokeWidth={1.7} aria-hidden="true" />
          <span>
            提醒时间目前固定为北京时间 08:00。保存待办后会自动更新未来三个早晨的推送；
            没有未完成任务时不会推送。
          </span>
        </div>

        {remoteError ? <p className="settings__error">{remoteError}</p> : null}
        {!githubConnected ? (
          <p className="settings__error">
            需要连接 GitHub 私有数据仓库后，提醒才会真正发送。
          </p>
        ) : null}
        {localError ? <p className="settings__error">{localError}</p> : null}
        {notice ? (
          <p className="settings__hint" role="status">
            {notice}
          </p>
        ) : null}

        <div className="settings__actions">
          <button
            className="settings__primary"
            type="submit"
            disabled={busy || !githubConnected}
          >
            <span
              className="status-dot status-dot--button"
              data-tone={isReady ? 'ok' : 'demo'}
            />
            {busy ? '保存中…' : '保存提醒设置'}
          </button>
          <span className="settings__status">
            <span className="status-dot" data-tone={isReady ? 'ok' : 'demo'} />
            {statusText}
          </span>
        </div>
      </form>

      <footer className="settings__foot">
        <a
          className="settings__token-link"
          href="https://ntfy.sh"
          target="_blank"
          rel="noreferrer"
        >
          打开 ntfy
          <ExternalLink size={13} strokeWidth={1.7} aria-hidden="true" />
        </a>
        <span>
          <Lock size={12} strokeWidth={1.7} aria-hidden="true" />
          主题保存在私有数据仓库
        </span>
      </footer>
    </section>
  )
}
