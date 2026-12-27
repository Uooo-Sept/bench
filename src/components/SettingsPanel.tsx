import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ExternalLink, KeyRound, Lock, X } from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import type { SyncStatus } from '../hooks/useGitHubTasks'
import { describeGitHubError, type GitHubConfig } from '../lib/github'
import { overlayOptics } from '../glass'

type SettingsPanelProps = {
  open: boolean
  onClose: () => void
  config: GitHubConfig | null
  syncStatus: SyncStatus
  syncError: string | null
  onConnect: (config: GitHubConfig) => Promise<void>
  onDisconnect: () => void
}

const statusText: Record<SyncStatus, string> = {
  demo: '未连接 · 演示数据',
  connecting: '正在验证连接…',
  syncing: '正在同步任务…',
  synced: '已连接 · 任务已同步',
  error: '已连接 · 同步失败',
}

function syncTone(status: SyncStatus) {
  if (status === 'synced') return 'ok'
  if (status === 'error') return 'error'
  if (status === 'demo') return 'demo'
  return 'busy'
}

export function SettingsPanel({
  open,
  onClose,
  config,
  syncStatus,
  syncError,
  onConnect,
  onDisconnect,
}: SettingsPanelProps) {
  const [dataRepo, setDataRepo] = useState(config?.dataRepo ?? '')
  const [codeRepo, setCodeRepo] = useState(config?.codeRepo ?? '')
  const [token, setToken] = useState(config?.token ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const firstFieldRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setDataRepo(config?.dataRepo ?? '')
    setCodeRepo(config?.codeRepo ?? '')
    setToken(config?.token ?? '')
    setError(null)
    setBusy(false)
    window.setTimeout(() => firstFieldRef.current?.focus(), 40)
  }, [open, config])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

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
      onClose()
    } catch (err) {
      setError(describeGitHubError(err))
    } finally {
      setBusy(false)
    }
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
        overLight
        elasticity={0.04}
        highlightIntensity={0.9}
      >
        <div className="settings">
          <header className="settings__head">
            <div>
              <p className="eyebrow">SYNC / PRIVATE DATA</p>
              <h2 id="settings-title">GitHub 连接</h2>
            </div>
            <button className="settings__close" type="button" onClick={onClose} aria-label="关闭设置">
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <p className="settings__lede">
            应用页公开，实验与任务数据放在你的私有仓库。你不需要使用 Git 命令。
            示例任务只在本机显示，不会写入仓库；真实任务会与已有数据合并。
          </p>

          <form className="settings__form" onSubmit={submit}>
            <label className="settings__field">
              <span className="settings__label">私有数据仓库</span>
              <input
                ref={firstFieldRef}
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
                <span className={`status-dot status-dot--button`} data-tone={syncTone(syncStatus)} />
                {busy ? '验证中…' : config ? '更新连接' : '保存并连接'}
              </button>
              {config ? (
                <button
                  className="settings__secondary"
                  type="button"
                  onClick={() => {
                    onDisconnect()
                    onClose()
                  }}
                >
                  断开
                </button>
              ) : null}
              <span className="settings__status">
                <span className="status-dot" data-tone={syncTone(syncStatus)} />
                {statusText[syncStatus]}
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
            <span>
              <Lock size={12} strokeWidth={1.7} aria-hidden="true" />
              Token 仅存于此浏览器
            </span>
          </footer>
        </div>
      </GlassSurface>
    </div>,
    document.body,
  )
}
