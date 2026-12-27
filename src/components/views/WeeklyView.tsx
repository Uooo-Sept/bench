import { Sparkles } from 'lucide-react'
import { weeklyReport } from '../../data/demo'

export function WeeklyView() {
  return (
    <div className="view view--weekly">
      <header className="view-head">
        <div>
          <p className="eyebrow">AI REVIEW</p>
          <h1 className="view-title">周报</h1>
        </div>
        <div className="view-head__aside">
          <span className="big-count">{weeklyReport.week.replace('第 ', '').replace(' 周', '')}</span>
          <span>周</span>
        </div>
      </header>

      <div className="weekly-layout">
        <aside className="weekly-aside">
          <span className="weekly-aside__mark">W52</span>
          <span className="weekly-aside__span">{weeklyReport.span}</span>
          <span className="weekly-aside__rule" />
          <span className="weekly-aside__ai">
            <Sparkles size={14} strokeWidth={1.8} aria-hidden="true" />
            AI 草稿
          </span>
          <span className="weekly-aside__time">{weeklyReport.generatedAt}</span>
        </aside>

        <article className="weekly-report">
          <p className="eyebrow">WEEKLY REVIEW · {weeklyReport.generatedAt}</p>
          <h2 className="weekly-report__title serif">{weeklyReport.title}</h2>
          <p className="weekly-report__summary">{weeklyReport.summary}</p>

          <div className="weekly-sections">
            {weeklyReport.sections.map((section, index) => (
              <section className="weekly-section" key={section.title}>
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
