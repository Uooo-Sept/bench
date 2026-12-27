import { Sparkles } from 'lucide-react'
import type { GeneratedWeeklyReport } from '../../lib/ai'
import { AIActionButton } from '../AIActionButton'

type WeeklyViewProps = {
  report: GeneratedWeeklyReport
  isSample: boolean
  aiConfigured: boolean
  aiBusy: boolean
  aiError: string | null
  onAIWeeklyAction: () => void
}

export function WeeklyView({
  report,
  isSample,
  aiConfigured,
  aiBusy,
  aiError,
  onAIWeeklyAction,
}: WeeklyViewProps) {
  const weekNumber = report.week.replace('第 ', '').replace(' 周', '')
  const mark = `W${weekNumber.padStart(2, '0')}`

  return (
    <div className="view view--weekly">
      <header className="view-head">
        <div>
          <p className="eyebrow">AI REVIEW</p>
          <h1 className="view-title">周报</h1>
        </div>
        <div className="view-head__aside">
          <span className="big-count">{weekNumber}</span>
          <span>周</span>
        </div>
      </header>

      {aiError ? <p className="github-notice">AI 周报失败：{aiError}</p> : null}

      <div className="weekly-layout">
        <aside className="weekly-aside">
          <span className="weekly-aside__mark">{mark}</span>
          <span className="weekly-aside__span">{report.span}</span>
          <span className="weekly-aside__rule" />
          <span className="weekly-aside__ai">
            <Sparkles size={14} strokeWidth={1.8} aria-hidden="true" />
            AI 草稿{isSample ? ' · 示例' : ''}
          </span>
          <span className="weekly-aside__time">{report.generatedAt}</span>
        </aside>

        <article className="weekly-report">
          <div className="weekly-report__top">
            <p className="eyebrow">WEEKLY REVIEW · {report.generatedAt}</p>
            <AIActionButton
              configured={aiConfigured}
              busy={aiBusy}
              label={isSample ? '生成周报' : '重新生成周报'}
              busyLabel="生成中…"
              onClick={onAIWeeklyAction}
            />
          </div>
          <h2 className="weekly-report__title serif">{report.title}</h2>
          <p className="weekly-report__summary">{report.summary}</p>

          <div className="weekly-sections">
            {report.sections.map((section, index) => (
              <section className="weekly-section" key={`${section.title}-${index}`}>
                <header>
                  <span className="weekly-section__num">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3>{section.title}</h3>
                </header>
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  )
}
