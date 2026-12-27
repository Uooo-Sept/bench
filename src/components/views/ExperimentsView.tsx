import { useState } from 'react'
import { ChevronRight, FileSpreadsheet, GitCommitHorizontal } from 'lucide-react'
import { experiments } from '../../data/demo'
import { FitCurve } from '../FitCurve'

export function ExperimentsView() {
  const [selectedId, setSelectedId] = useState(experiments[0].id)
  const selected = experiments.find((run) => run.id === selectedId) ?? experiments[0]

  return (
    <div className="view view--experiments">
      <header className="view-head">
        <div>
          <p className="eyebrow">OFFLINE FERMENTATION</p>
          <h1 className="view-title">实验簿</h1>
        </div>
        <div className="view-head__aside">
          <span className="big-count">{String(experiments.length).padStart(2, '0')}</span>
          <span>离线运行</span>
        </div>
      </header>

      <div className="experiments-layout">
        <div className="run-list" role="listbox" aria-label="离线运行">
          {experiments.map((run) => (
            <button
              type="button"
              key={run.id}
              role="option"
              aria-selected={run.id === selectedId}
              className={`run-row${run.id === selectedId ? ' is-active' : ''}`}
              onClick={() => setSelectedId(run.id)}
            >
              <span className="run-row__date">{run.date}</span>
              <span className="run-row__body">
                <span className="run-row__id">{run.id}</span>
                <span className="run-row__status">{run.status}</span>
              </span>
              <ChevronRight size={16} strokeWidth={1.7} aria-hidden="true" />
            </button>
          ))}
        </div>

        <section className="run-detail" aria-label="当前运行">
          <div className="run-detail__top">
            <div>
              <p className="eyebrow">CURRENT RUN</p>
              <h2 className="run-detail__id">{selected.id}</h2>
            </div>
            <span className="status-pill">
              <span className="status-dot" />
              {selected.status}
            </span>
          </div>

          <div className="run-data-row">
            <span className="run-data-row__icon">
              <FileSpreadsheet size={21} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div className="run-data-row__body">
              <span className="run-data-row__name">{selected.file}</span>
              <span className="run-data-row__meta">
                CSV · {selected.size} · {selected.source}
              </span>
            </div>
            <span className="mono-chip">CSV</span>
          </div>

          <dl className="run-meta">
            <div>
              <dt>模型</dt>
              <dd>{selected.model}</dd>
            </div>
            <div>
              <dt>阶段</dt>
              <dd>{selected.stage}</dd>
            </div>
            <div>
              <dt>来源</dt>
              <dd>{selected.source}</dd>
            </div>
            <div>
              <dt>Git commit</dt>
              <dd className="mono">
                <GitCommitHorizontal size={14} strokeWidth={1.7} aria-hidden="true" />
                {selected.commit}
              </dd>
            </div>
          </dl>

          <div className="run-detail__foot">
            <span className="eyebrow">下一步</span>
            <p>把这一轮的拟合结果放回实验记录，再开始参数一致性检查。</p>
          </div>
        </section>
      </div>

      <section className="fit-section" aria-labelledby="fit-heading">
        <header className="section-head">
          <div className="section-head__title">
            <h2 id="fit-heading">μmax 拟合</h2>
            <span className="count">FIT</span>
          </div>
          <span className="mono-chip">DEMO</span>
        </header>
        <FitCurve />
      </section>
    </div>
  )
}
