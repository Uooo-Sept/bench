import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Presentation, Upload, X } from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import type { PresentationItem } from '../data/demo'
import { overlayOptics } from '../glass'
import { putPresentationFile } from '../lib/presentationFiles'
import { parsePptx } from '../lib/pptx'

type PresentationEditorProps = {
  initial: PresentationItem | null
  onClose: () => void
  onSave: (presentation: PresentationItem) => void
}

function randomId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `talk-${crypto.randomUUID()}`
  }
  return `talk-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function todayLabel() {
  const now = new Date()
  return `${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

function blankPresentation(): PresentationItem {
  const now = new Date().toISOString()
  return {
    id: randomId(),
    title: '',
    date: todayLabel(),
    version: 'v1',
    fileName: '',
    fileSize: '',
    slides: [],
    createdAt: now,
    updatedAt: now,
  }
}

export function PresentationEditor({
  initial,
  onClose,
  onSave,
}: PresentationEditorProps) {
  const [item, setItem] = useState<PresentationItem>(() => initial ?? blankPresentation())
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [parsing, setParsing] = useState(false)
  const [busy, setBusy] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const timer = window.setTimeout(() => titleRef.current?.focus(), 60)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(timer)
    }
  }, [onClose])

  const chooseFile = () => fileInputRef.current?.click()

  const parseSelectedFile = async (selected: File) => {
    if (!/\.pptx$/i.test(selected.name)) {
      setError('目前只支持 .pptx。如果是 .ppt，请先在 PowerPoint 里另存为 .pptx。')
      return
    }
    setParsing(true)
    setError(null)
    try {
      const slides = await parsePptx(selected)
      setFile(selected)
      setItem((current) => ({
        ...current,
        title: current.title.trim() || selected.name.replace(/\.pptx$/i, ''),
        fileName: selected.name,
        fileSize: formatBytes(selected.size),
        slides,
        feedback: undefined,
        feedbackAt: undefined,
      }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PPTX 解析失败')
    } finally {
      setParsing(false)
    }
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (parsing) return
    const fileName = item.fileName.trim()
    const title = item.title.trim() || fileName.replace(/\.pptx$/i, '')
    if (!title) {
      setError('请填写汇报标题，或选择一个 PPTX 文件。')
      return
    }
    if (!item.slides.length) {
      setError('请先选择一个 .pptx 文件。')
      return
    }

    setBusy(true)
    setError(null)
    try {
      if (file) await putPresentationFile(item.id, file)
      const now = new Date().toISOString()
      const next: PresentationItem = {
        ...item,
        title,
        date: item.date.trim(),
        version: item.version.trim(),
        fileName: fileName || item.fileName,
        createdAt: initial?.createdAt ?? item.createdAt,
        updatedAt: now,
        sample: false,
      }
      onSave(next)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败')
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
        aria-labelledby="presentation-editor-title"
        className="settings-panel presentation-editor-panel"
        cornerRadius={30}
        optics={overlayOptics}
        overLight
        elasticity={0.04}
        highlightIntensity={0.9}
      >
        <div className="settings">
          <header className="settings__head">
            <div>
              <p className="eyebrow">MEETING ARTIFACT</p>
              <h2 id="presentation-editor-title">{initial ? '编辑组会汇报' : '添加组会汇报'}</h2>
            </div>
            <button className="settings__close" type="button" onClick={onClose} aria-label="关闭">
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <p className="settings__lede">
            这里记录汇报主题、日期、版本和反馈；原文件只保存在当前浏览器，不上传到 GitHub。
          </p>

          <form className="settings__form experiment-form" onSubmit={submit}>
            <div className="experiment-form__grid">
              <label className="settings__field">
                <span className="settings__label">标题</span>
                <input
                  ref={titleRef}
                  data-testid="presentation-title"
                  value={item.title}
                  onChange={(event) =>
                    setItem((current) => ({ ...current, title: event.target.value }))
                  }
                  placeholder="组会：本周模型进展"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>

              <label className="settings__field">
                <span className="settings__label">日期</span>
                <input
                  data-testid="presentation-date"
                  value={item.date}
                  onChange={(event) =>
                    setItem((current) => ({ ...current, date: event.target.value }))
                  }
                  placeholder="12.28"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>

              <label className="settings__field">
                <span className="settings__label">版本</span>
                <input
                  data-testid="presentation-version"
                  value={item.version}
                  onChange={(event) =>
                    setItem((current) => ({ ...current, version: event.target.value }))
                  }
                  placeholder="v1"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>

              <div className="settings__field experiment-form__wide">
                <span className="settings__label">
                  PPTX 文件 <span>原文件只存当前浏览器</span>
                </span>
                <div className="experiment-file-row">
                  <span className="presentation-file-path">
                    {item.fileName || '尚未选择 .pptx'}
                  </span>
                  <input
                    ref={fileInputRef}
                    className="visually-hidden"
                    type="file"
                    accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                    onChange={(event) => {
                      const selected = event.target.files?.[0]
                      if (selected) void parseSelectedFile(selected)
                      event.target.value = ''
                    }}
                  />
                  <button
                    className="experiment-file-button"
                    type="button"
                    onClick={chooseFile}
                    disabled={parsing || busy}
                  >
                    <Upload size={13} strokeWidth={1.7} aria-hidden="true" />
                    {parsing ? '解析中…' : file ? '替换 PPTX' : '选择 PPTX'}
                  </button>
                </div>
              </div>
            </div>

            {item.slides.length ? (
              <div className="presentation-import-summary" data-testid="presentation-parse-summary">
                <Presentation size={17} strokeWidth={1.6} aria-hidden="true" />
                <span>
                  已解析 {item.slides.length} 张幻灯片
                  {item.fileSize ? ` · ${item.fileSize}` : ''}
                </span>
              </div>
            ) : null}

            {file ? (
              <p className="settings__hint">
                替换文件会覆盖当前浏览器里的原文件，并清空旧反馈；元数据同步不包含二进制文件。
              </p>
            ) : null}

            {error ? (
              <p className="settings__error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="settings__actions">
              <button
                className="settings__primary"
                type="submit"
                disabled={busy || parsing}
                data-testid="presentation-save"
              >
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
