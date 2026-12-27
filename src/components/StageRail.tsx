import type { StageItem } from '../data/demo'

type StageRailProps = {
  stages: StageItem[]
  phaseNumber: number
  phaseTotal: number
}

export function StageRail({ stages, phaseNumber, phaseTotal }: StageRailProps) {
  return (
    <section className="spine-wrap" aria-label="研究进度">
      <div className="spine__meta">
        <span className="eyebrow">研究进度</span>
        <span className="spine__count">
          {String(phaseNumber).padStart(2, '0')} / {String(phaseTotal).padStart(2, '0')}
        </span>
      </div>
      <ol className="spine">
        {stages.map((stage) => (
          <li key={stage.id} className={`spine__item is-${stage.state}`}>
            <span className="spine__node" aria-hidden="true" />
            <span className="spine__num">{String(stage.id).padStart(2, '0')}</span>
            <span className="spine__label">{stage.label}</span>
            {stage.detail ? <span className="spine__detail">{stage.detail}</span> : null}
          </li>
        ))}
      </ol>
    </section>
  )
}
