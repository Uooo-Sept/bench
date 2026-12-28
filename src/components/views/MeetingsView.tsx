import { useState } from 'react'
import {
  ChevronRight,
  Download,
  FileDown,
  Pencil,
  Plus,
  Presentation,
  Sparkles,
} from 'lucide-react'
import type { PresentationItem } from '../../data/demo'
import { describeAIError } from '../../lib/ai'
import { getPresentationFile } from '../../lib/presentationFiles'
import { PresentationEditor } from '../PresentationEditor'

type MeetingsViewProps = {
  presentations: PresentationItem[]
  syncError?: string | null
  aiConfigured: boolean
  onSave: (presentation: PresentationItem) => void
  onGenerateFeedback: (presentation: PresentationItem) => Promise<void>
  onGenerateDeck: () => Promise<void>
  onOpenAISettings: () => void
}

function timeLabel(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

export function MeetingsView({
  presentations,
  syncError,
  aiConfigured,
  onSave,
  onGenerateFeedback,
  onGenerateDeck,
  onOpenAISettings,
}: MeetingsViewProps) {
  const [selectedId, setSelectedId] = useState(presentations[0]?.id ?? '')
  const [editor, setEditor] = useState<{ initial: PresentationItem | null } | null>(null)
  const [feedbackBusyId, setFeedbackBusyId] = useState<string | null>(null)
  const [feedbackError, setFeedbackError] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [deckBusy, setDeckBusy] = useState(false)
  const [deckError, setDeckError] = useState<string | null>(null)

  const ordered = [...presentations].sort((a, b) =>
    (b.createdAt ?? b.updatedAt ?? '').localeCompare(
      a.createdAt ?? a.updatedAt ?? '',
    ),
  )
  const activeId = ordered.some((item) => item.id === selectedId)
    ? selectedId
    : (ordered[0]?.id ?? '')
  const selected = ordered.find((item) => item.id === activeId)

  const openFile = async () => {
    if (!selected) return
    setFileError(null)
    try {
      const stored = await getPresentationFile(selected.id)
      if (!stored) {
        setFileError('原文件不在当前浏览器里；可以重新上传 PPTX，或从原电脑取回。')
        return
      }
      const url = URL.createObjectURL(stored.blob)
      const link = document.createElement('a')
      link.href = url
      link.download = stored.name || selected.fileName || 'presentation.pptx'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1500)
    } catch (err) {
      setFileError(err instanceof Error ? err.message : '原文件读取失败')
    }
  }

  const requestFeedback = async (presentation: PresentationItem) => {
    if (!aiConfigured) {
      onOpenAISettings()
      return
    }
    setFeedbackError(null)
    setFeedbackBusyId(presentation.id)
    try {
      await onGenerateFeedback(presentation)
    } catch (err) {
      setFeedbackError(describeAIError(err))
    } finally {
      setFeedbackBusyId(null)
    }
  }

  const save = (presentation: PresentationItem) => {
    onSave(presentation)
    setSelectedId(presentation.id)
  }

  const generateDeck = async () => {
    setDeckBusy(true)
    setDeckError(null)
    try {
      await onGenerateDeck()
    } catch (err) {
      setDeckError(err instanceof Error ? err.message : 'PPTX 草稿生成失败')
    } finally {
      setDeckBusy(false)
    }
  }

  return (
    <div className="view view--meetings">
      <header className="view-head">
        <div>
          <p className="eyebrow">MEETING ARTIFACTS</p>
          <h1 className="view-title">组会</h1>
        </div>
        <div className="view-head__aside">
          <span className="big-count">{String(presentations.length).padStart(2, '0')}</span>
          <span>汇报档案</span>
          <button
            className="text-button view-head__add"
            type="button"
            onClick={() => setEditor({ initial: null })}
          >
            <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
            添加组会
          </button>
          <button
            className="text-button view-head__add"
            type="button"
            onClick={() => void generateDeck()}
            disabled={deckBusy}
          >
            <FileDown size={14} strokeWidth={1.8} aria-hidden="true" />
            {deckBusy ? '生成中…' : '生成 PPTX 草稿'}
          </button>
        </div>
      </header>

      {syncError ? (
        <p className="github-notice">组会记录同步失败：{syncError}</p>
      ) : null}
      {deckError ? (
        <p className="github-notice">PPTX 草稿生成失败：{deckError}</p>
      ) : null}

      {selected ? (
        <div className="meetings-layout">
          <div className="meeting-list" role="listbox" aria-label="组会汇报列表">
            {ordered.map((item) => (
              <button
                type="button"
                key={item.id}
                role="option"
                aria-selected={item.id === activeId}
                className={`meeting-row${item.id === activeId ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedId(item.id)
                  setFeedbackError(null)
                  setFileError(null)
                }}
              >
                <span className="meeting-row__date">{item.date || '—'}</span>
                <span className="meeting-row__body">
                  <span className="meeting-row__title">{item.title}</span>
                  <span className="meeting-row__meta">
                    {[item.version, `${item.slides.length} 页`].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <ChevronRight size={16} strokeWidth={1.7} aria-hidden="true" />
              </button>
            ))}
          </div>

          <section className="meeting-detail" aria-label="当前组会汇报">
            <div className="meeting-detail__top">
              <div>
                <p className="eyebrow">CURRENT DECK</p>
                <h2 className="meeting-detail__title">{selected.title}</h2>
                <p className="meeting-detail__meta">
                  {[selected.date, selected.version].filter(Boolean).join(' · ')}
                </p>
              </div>
              <button
                className="text-button"
                type="button"
                onClick={() => setEditor({ initial: selected })}
              >
                <Pencil size={13} strokeWidth={1.7} aria-hidden="true" />
                编辑信息
              </button>
            </div>

            <div className="meeting-file-row">
              <span className="meeting-file-row__icon">
                <Presentation size={21} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div className="meeting-file-row__body">
                <span className="meeting-file-row__name">
                  {selected.fileName || '未关联 PPTX'}
                </span>
                <span className="meeting-file-row__meta">
                  {[`${selected.slides.length} 张幻灯片`, selected.fileSize]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
              <button
                className="text-button meeting-file-row__action"
                type="button"
                onClick={() => void openFile()}
              >
                <Download size={13} strokeWidth={1.7} aria-hidden="true" />
                原文件
              </button>
            </div>

            {fileError ? (
              <p className="meeting-inline-error" role="alert">
                {fileError}
              </p>
            ) : null}

            <section className="meeting-review" aria-labelledby="meeting-review-heading">
              <header className="section-head">
                <div className="section-head__title">
                  <h2 id="meeting-review-heading">AI 反馈</h2>
                  <span className="count">REVIEW</span>
                </div>
                {aiConfigured ? (
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => void requestFeedback(selected)}
                    disabled={feedbackBusyId === selected.id}
                  >
                    <Sparkles size={13} strokeWidth={1.7} aria-hidden="true" />
                    {feedbackBusyId === selected.id
                      ? '正在审阅…'
                      : selected.feedback
                        ? '重新生成'
                        : '生成反馈'}
                  </button>
                ) : (
                  <button className="text-button" type="button" onClick={onOpenAISettings}>
                    配置 AI
                  </button>
                )}
              </header>

              {feedbackError ? (
                <p className="settings__error meeting-review__error" role="alert">
                  {feedbackError}
                </p>
              ) : null}

              {selected.feedback ? (
                <div className="meeting-review__body">
                  <p className="meeting-review__text">{selected.feedback}</p>
                  {selected.feedbackAt ? (
                    <p className="meeting-review__stamp">
                      Generated {timeLabel(selected.feedbackAt)}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="meeting-review__empty">
                  {aiConfigured
                    ? '还没有反馈。生成一段针对逻辑、证据和表达的具体修改建议。'
                    : '先在设置里配置 AI，再生成对这份 PPT 的改进建议。'}
                </p>
              )}
            </section>

            <details className="meeting-transcript">
              <summary>PPT 文字 · {selected.slides.length} 页</summary>
              <div className="meeting-transcript__body">
                {selected.slides.map((slide) => (
                  <div className="meeting-transcript__slide" key={slide.number}>
                    <span className="meeting-transcript__number">Slide {slide.number}</span>
                    <p>{slide.text || '（这一页没有可提取的文字）'}</p>
                  </div>
                ))}
              </div>
            </details>
          </section>
        </div>
      ) : (
        <section className="meeting-empty">
          <span className="meeting-empty__mark">
            <Presentation size={35} strokeWidth={1.35} aria-hidden="true" />
          </span>
          <p className="serif">还没有组会汇报。</p>
          <p className="meeting-empty__sub">
            放一份 PPTX 进来，先记录，再生成一份可以改的反馈。
          </p>
          <button
            className="text-button"
            type="button"
            onClick={() => setEditor({ initial: null })}
          >
            <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
            添加第一份组会
          </button>
        </section>
      )}

      {editor ? (
        <PresentationEditor
          initial={editor.initial}
          onClose={() => setEditor(null)}
          onSave={save}
        />
      ) : null}
    </div>
  )
}
