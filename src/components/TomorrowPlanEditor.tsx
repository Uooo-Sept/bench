import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Moon, X } from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import { overlayOptics } from '../glass'

type TomorrowPlanEditorProps = {
  onClose: () => void
  onSave: (titles: string[], due: string) => void
}

function tomorrowLabel() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return `${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

export function TomorrowPlanEditor({ onClose, onSave }: TomorrowPlanEditorProps) {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const due = tomorrowLabel()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(timer)
    }
  }, [onClose])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const titles = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    if (!titles.length) {
      setError('至少写一件事。')
      return
    }
    onSave(titles, due)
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
        aria-labelledby="tomorrow-plan-title"
        className="settings-panel tomorrow-plan-panel"
        cornerRadius={30}
        optics={overlayOptics}
        elasticity={0.04}
        highlightIntensity={0.9}
      >
        <div className="settings">
          <header className="settings__head">
            <div>
              <p className="eyebrow">NIGHT PLAN</p>
              <h2 id="tomorrow-plan-title">今晚 · 明天</h2>
            </div>
            <button className="settings__close" type="button" onClick={onClose} aria-label="关闭">
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <p className="settings__lede">
            一行一件事。保存后会进入待办；明早北京时间 08:00 的 ntfy 推送会带上它们。
          </p>

          <form className="settings__form" onSubmit={submit}>
            <div className="settings__field">
              <span className="settings__label">
                明天 <span>{due}</span>
              </span>
              <textarea
                ref={inputRef}
                className="plan-textarea"
                value={text}
                onChange={(event) => {
                  setText(event.target.value)
                  if (error) setError(null)
                }}
                placeholder={'整理 F-2026-12-24 离线数据\n检查模型输入输出一致性\n给导师发本周进展'}
                rows={7}
                spellCheck={false}
              />
            </div>

            <div className="plan-meta">
              <span>
                <Moon size={13} strokeWidth={1.7} aria-hidden="true" />
                可以一次写多行
              </span>
              <span>{text.split(/\r?\n/).filter((line) => line.trim()).length} 件</span>
            </div>

            {error ? (
              <p className="settings__error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="settings__actions">
              <button className="settings__primary" type="submit">
                保存到明天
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
