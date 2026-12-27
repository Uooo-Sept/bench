import { useState } from 'react'
import {
  ChevronRight,
  FileSpreadsheet,
  GitCommitHorizontal,
  Pencil,
  Plus,
} from 'lucide-react'
import type { ExperimentItem } from '../../data/demo'
import { ExperimentEditor } from '../ExperimentEditor'
import { FitCurve } from '../FitCurve'

type ExperimentsViewProps = {
  experiments: ExperimentItem[]
  syncError?: string | null
  onSave: (run: ExperimentItem) => void
}

function runSortKey(run: ExperimentItem) {
  return /^F-\d{4}-\d{2}-\d{2}/.exec(run.id)?.[0] ?? run.date
}

export function ExperimentsView({ experiments, syncError, onSave }: ExperimentsViewProps) {
  const [selectedId, setSelectedId] = useState(experiments[0]?.id ?? '')
  const [editor, setEditor] = useState<{ initial: ExperimentItem | null } | null>(null)
  const ordered = [...experiments].sort((a, b) => runSortKey(b).localeCompare(runSortKey(a)))
  const activeId = ordered.some((run) => run.id === selectedId)
    ? selectedId
    : (ordered[0]?.id ?? '')
  const selected = ordered.find((run) => run.id === activeId)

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
          <button
            className="text-button view-head__add"
            type="button"
            onClick={() => setEditor({ initial: null })}
          >
            <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
            记录实验
          </button>
        </div>
      </header>

      {syncError ? <p className="github-notice">实验记录同步失败：{syncError}</p> : null}

      {selected ? (
        <>
          <div className="experiments-layout">
            <div className="run-list" role="listbox" aria-label="离线运行">
              {ordered.map((run) => (
                <button
                  type="button"
                  key={run.id}
                  role="option"
                  aria-selected={run.id === activeId}
                  className={`run-row${run.id === activeId ? ' is-active' : ''}`}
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
                <div className="run-detail__actions">
                  <span className="status-pill">
                    <span className="status-dot" />
                    {selected.status}
                  </span>
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => setEditor({ initial: selected })}
                  >
                    <Pencil size={13} strokeWidth={1.7} aria-hidden="true" />
                    编辑
                  </button>
                </div>
              </div>

              <div className="run-data-row">
                <span className="run-data-row__icon">
                  <FileSpreadsheet size={21} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div className="run-data-row__body">
                  <span className="run-data-row__name">{selected.file || '未关联 CSV'}</span>
                  <span className="run-data-row__meta">
                    {[selected.size, selected.source].filter(Boolean).join(' · ') ||
                      'CSV 由 Syncthing 同步'}
                  </span>
                </div>
                <span className="mono-chip">CSV</span>
              </div>

              <dl className="run-meta">
                <div>
                  <dt>模型</dt>
                  <dd>{selected.model || '—'}</dd>
                </div>
                <div>
                  <dt>阶段</dt>
                  <dd>{selected.stage || '—'}</dd>
                </div>
                <div>
                  <dt>来源</dt>
                  <dd>{selected.source || '—'}</dd>
                </div>
                <div>
                  <dt>Git commit</dt>
                  <dd className="mono">
                    <GitCommitHorizontal size={14} strokeWidth={1.7} aria-hidden="true" />
                    {selected.commit || '—'}
                  </dd>
                </div>
              </dl>

              <div className="run-detail__foot">
                <span className="eyebrow">下一步</span>
                <p>继续当前阶段，把这一轮的结果写回实验记录。</p>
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
        </>
      ) : (
        <section className="experiment-empty">
          <p>还没有实验记录。</p>
          <button
            className="text-button"
            type="button"
            onClick={() => setEditor({ initial: null })}
          >
            <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
            记录第一条运行
          </button>
        </section>
      )}

      {editor ? (
        <ExperimentEditor
          initial={editor.initial}
          existingIds={experiments.map((run) => run.id)}
          onClose={() => setEditor(null)}
          onSave={(run) => {
            onSave(run)
            setSelectedId(run.id)
          }}
        />
      ) : null}
    </div>
  )
}
