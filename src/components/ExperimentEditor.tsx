import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FileSpreadsheet, X } from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import type { ExperimentItem } from '../data/demo'
import { overlayOptics } from '../glass'

type ExperimentEditorProps = {
  initial: ExperimentItem | null
  existingIds: string[]
  onClose: () => void
  onSave: (run: ExperimentItem) => void
}

function newRun(existingIds: string[]): ExperimentItem {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const base = `F-${now.getFullYear()}-${month}-${day}`
  let id = base
  let suffix = 2
  while (existingIds.includes(id)) id = `${base}-${suffix++}`
  return {
    id,
    date: `${month}.${day}`,
    model: 'ecModel v0.4',
    status: '待整理',
    file: '',
    size: '',
    source: '干实验电脑',
    stage: '整理',
    commit: '',
    sample: false,
  }
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

export function ExperimentEditor({
  initial,
  existingIds,
  onClose,
  onSave,
}: ExperimentEditorProps) {
  const [run, setRun] = useState<ExperimentItem>(() => initial ?? newRun(existingIds))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const firstFieldRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const timer = window.setTimeout(() => firstFieldRef.current?.focus(), 60)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(timer)
    }
  }, [onClose])

  const set = <K extends keyof ExperimentItem>(key: K, value: ExperimentItem[K]) => {
    setRun((current) => ({ ...current, [key]: value }))
  }

  const pickFile = () => fileInputRef.current?.click()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const next: ExperimentItem = {
      ...run,
      id: run.id.trim(),
      date: run.date.trim(),
      model: run.model.trim(),
      status: run.status.trim(),
      file: run.file.trim(),
      size: run.size.trim(),
      source: run.source.trim(),
      stage: run.stage.trim(),
      commit: run.commit.trim(),
      sample: false,
      updatedAt: new Date().toISOString(),
    }
    if (!next.id || !next.date || !next.status) {
      setError('请填写运行 ID、日期和状态。')
      return
    }
    if (!initial && existingIds.includes(next.id)) {
      setError('这个运行 ID 已存在。请换一个 ID，或直接编辑已有运行。')
      return
    }
    setBusy(true)
    onSave(next)
    onClose()
    setBusy(false)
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
        aria-labelledby="experiment-editor-title"
        className="settings-panel experiment-editor-panel"
        cornerRadius={30}
        optics={overlayOptics}
        overLight
        elasticity={0.04}
        highlightIntensity={0.9}
      >
        <div className="settings">
          <header className="settings__head">
            <div>
              <p className="eyebrow">EXPERIMENT LOG</p>
              <h2 id="experiment-editor-title">{initial ? '编辑实验' : '记录实验'}</h2>
            </div>
            <button className="settings__close" type="button" onClick={onClose} aria-label="关闭">
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <p className="settings__lede">
            只保存运行元数据；CSV 文件由 Syncthing 同步，不上传到 GitHub。
          </p>

          <form className="settings__form experiment-form" onSubmit={submit}>
            <div className="experiment-form__grid">
              <label className="settings__field experiment-form__wide">
                <span className="settings__label">运行 ID</span>
                <input
                  ref={firstFieldRef}
                  value={run.id}
                  onChange={(event) => set('id', event.target.value)}
                  placeholder="F-2026-12-27"
                  autoComplete="off"
                  spellCheck={false}
                  disabled={Boolean(initial)}
                  required
                />
              </label>

              <label className="settings__field">
                <span className="settings__label">日期</span>
                <input
                  value={run.date}
                  onChange={(event) => set('date', event.target.value)}
                  placeholder="12.27"
                  autoComplete="off"
                  spellCheck={false}
                  required
                />
              </label>

              <label className="settings__field">
                <span className="settings__label">状态</span>
                <input
                  value={run.status}
                  onChange={(event) => set('status', event.target.value)}
                  placeholder="待整理"
                  autoComplete="off"
                  spellCheck={false}
                  required
                />
              </label>

              <label className="settings__field">
                <span className="settings__label">模型</span>
                <input
                  value={run.model}
                  onChange={(event) => set('model', event.target.value)}
                  placeholder="ecModel v0.4"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>

              <label className="settings__field">
                <span className="settings__label">阶段</span>
                <input
                  value={run.stage}
                  onChange={(event) => set('stage', event.target.value)}
                  placeholder="拟合"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>

              <label className="settings__field">
                <span className="settings__label">来源</span>
                <input
                  value={run.source}
                  onChange={(event) => set('source', event.target.value)}
                  placeholder="干实验电脑"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>

              <label className="settings__field">
                <span className="settings__label">Git commit</span>
                <input
                  value={run.commit}
                  onChange={(event) => set('commit', event.target.value)}
                  placeholder="可选"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>

              <label className="settings__field experiment-form__wide">
                <span className="settings__label">
                  CSV 文件 <span>只记录文件名和大小</span>
                </span>
                <div className="experiment-file-row">
                  <input
                    value={run.file}
                    onChange={(event) => set('file', event.target.value)}
                    placeholder="offline_fermentation.csv"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <input
                    ref={fileInputRef}
                    className="visually-hidden"
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (!file) return
                      setRun((current) => ({
                        ...current,
                        file: file.name,
                        size: formatBytes(file.size),
                      }))
                      event.target.value = ''
                    }}
                  />
                  <button className="experiment-file-button" type="button" onClick={pickFile}>
                    <FileSpreadsheet size={13} strokeWidth={1.7} aria-hidden="true" />
                    选择 CSV
                  </button>
                </div>
              </label>

              <label className="settings__field">
                <span className="settings__label">文件大小</span>
                <input
                  value={run.size}
                  onChange={(event) => set('size', event.target.value)}
                  placeholder="42.6 MB"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>
            </div>

            {error ? <p className="settings__error">{error}</p> : null}

            <div className="settings__actions">
              <button className="settings__primary" type="submit" disabled={busy}>
                {initial ? '更新记录' : '保存记录'}
              </button>
              <button className="settings__secondary" type="button" onClick={onClose}>
                取消
              </button>
            </div>
          </form>
        </div>
      </GlassSurface>
    </div>,
    document.body,
  )
}
