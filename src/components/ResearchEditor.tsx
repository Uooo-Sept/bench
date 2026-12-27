import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import { overlayOptics } from '../glass'
import type { ResearchData } from '../lib/research'

type ResearchEditorProps = {
  initial: ResearchData
  onClose: () => void
  onSave: (next: ResearchData) => void
}

export function ResearchEditor({ initial, onClose, onSave }: ResearchEditorProps) {
  const currentStage =
    initial.stages.find((stage) => stage.state === 'current') ?? initial.stages[0]
  const [model, setModel] = useState(initial.model)
  const [question, setQuestion] = useState(initial.question)
  const [currentStageId, setCurrentStageId] = useState(currentStage?.id ?? 1)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const questionRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const timer = window.setTimeout(() => questionRef.current?.focus(), 60)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(timer)
    }
  }, [onClose])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const nextQuestion = question.trim()
    const nextModel = model.trim()
    if (!nextQuestion || !nextModel) {
      setError('请填写当前问题和模型版本。')
      return
    }
    const nextStages = initial.stages.map((stage) => ({
      ...stage,
      state:
        stage.id === currentStageId
          ? ('current' as const)
          : stage.id < currentStageId
            ? ('done' as const)
            : ('next' as const),
    }))
    setBusy(true)
    onSave({
      question: nextQuestion,
      model: nextModel,
      stages: nextStages,
      updatedAt: new Date().toISOString(),
    })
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
        aria-labelledby="research-editor-title"
        className="settings-panel research-editor-panel"
        cornerRadius={30}
        optics={overlayOptics}
        overLight
        elasticity={0.04}
        highlightIntensity={0.9}
      >
        <div className="settings">
          <header className="settings__head">
            <div>
              <p className="eyebrow">RESEARCH SPINE</p>
              <h2 id="research-editor-title">编辑研究进度</h2>
            </div>
            <button className="settings__close" type="button" onClick={onClose} aria-label="关闭">
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <p className="settings__lede">
            选择当前阶段；之前的阶段会自动标记为完成，之后的阶段保持未开始。
          </p>

          <form className="settings__form" onSubmit={submit}>
            <label className="settings__field">
              <span className="settings__label">当前问题</span>
              <textarea
                ref={questionRef}
                className="research-question-input"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                rows={3}
                required
              />
            </label>

            <div className="research-form__row">
              <label className="settings__field">
                <span className="settings__label">模型版本</span>
                <input
                  value={model}
                  onChange={(event) => setModel(event.target.value)}
                  placeholder="ecModel v0.4"
                  autoComplete="off"
                  spellCheck={false}
                  required
                />
              </label>

              <label className="settings__field">
                <span className="settings__label">当前阶段</span>
                <select
                  value={currentStageId}
                  onChange={(event) => setCurrentStageId(Number(event.target.value))}
                >
                  {initial.stages.map((stage) => (
                    <option key={stage.id} value={stage.id}>
                      {String(stage.id).padStart(2, '0')} · {stage.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {error ? <p className="settings__error">{error}</p> : null}

            <div className="settings__actions">
              <button className="settings__primary" type="submit" disabled={busy}>
                保存进度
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
