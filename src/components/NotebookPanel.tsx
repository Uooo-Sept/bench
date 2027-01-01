import { PanelRightClose } from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import { useClock } from '../hooks/useClock'
import type { NotebookSyncStatus } from '../hooks/useGitHubNotebook'
import { notebookOptics } from '../glass'
import type { NotebookData } from '../lib/notebook'

type NotebookPanelProps = {
  notebook: NotebookData
  status: NotebookSyncStatus
  error: string | null
  onChange: (next: NotebookData) => void
  onCollapse: () => void
}

const statusText: Record<NotebookSyncStatus, string> = {
  demo: '本机保存',
  connecting: '连接中',
  syncing: '保存中…',
  synced: '已同步',
  error: '同步失败',
}

function toneOf(status: NotebookSyncStatus) {
  if (status === 'synced') return 'ok'
  if (status === 'error') return 'error'
  if (status === 'demo') return 'demo'
  return 'busy'
}

export function NotebookPanel({
  notebook,
  status,
  error,
  onChange,
  onCollapse,
}: NotebookPanelProps) {
  const now = useClock()
  const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`

  return (
    <aside className="notebook-panel" aria-label="研究笔记">
      <GlassSurface
        className="notebook-panel__surface"
        cornerRadius={24}
        optics={notebookOptics}
        elasticity={0.06}
        highlightIntensity={0.75}
      >
        <div className="notebook">
          <header className="notebook__head">
            <div>
              <p className="eyebrow">FIELD NOTE</p>
              <h2 className="notebook__title">笔记</h2>
            </div>
            <div className="notebook__head-right">
              <time className="notebook__date">{date}</time>
              <button
                className="notebook__collapse"
                type="button"
                onClick={onCollapse}
                aria-label="收起笔记"
                title="收起笔记"
              >
                <PanelRightClose size={16} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="notebook__page">
            <textarea
              className="notebook__text"
              value={notebook.text}
              onChange={(event) =>
                onChange({
                  text: event.target.value,
                  updatedAt: new Date().toISOString(),
                })
              }
              placeholder="记下今天的问题、观察和下一步。"
              aria-label="研究笔记内容"
              spellCheck={false}
            />
          </div>

          <footer className="notebook__foot">
            <span className="notebook__status" title={error ?? undefined}>
              <span className="status-dot" data-tone={toneOf(status)} aria-hidden="true" />
              {statusText[status]}
            </span>
            <span>{notebook.text ? `${notebook.text.length} 字符` : '自动保存'}</span>
          </footer>
          {error ? <p className="notebook__error">{error}</p> : null}
        </div>
      </GlassSurface>
    </aside>
  )
}
