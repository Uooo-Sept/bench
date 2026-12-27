import { GlassSurface } from 'nico-glass-kit'
import type { ViewKey } from '../data/demo'
import type { SyncStatus } from '../hooks/useGitHubTasks'
import { railOptics } from '../glass'
import { navItems } from '../navigation'
import { BrandMark } from './BrandMark'

type RailProps = {
  view: ViewKey
  syncStatus: SyncStatus
}

const railStatus: Record<SyncStatus, { label: string; tone: string }> = {
  demo: { label: '本地原型 · DEMO', tone: 'demo' },
  connecting: { label: 'GitHub · 连接中', tone: 'busy' },
  syncing: { label: 'GitHub · 同步中', tone: 'busy' },
  synced: { label: 'GitHub · 任务已同步', tone: 'ok' },
  error: { label: 'GitHub · 同步失败', tone: 'error' },
}

export function Rail({ view, syncStatus }: RailProps) {
  return (
    <GlassSurface
      as="aside"
      className="rail-panel"
      cornerRadius={32}
      optics={railOptics}
      elasticity={0.08}
      highlightIntensity={0.8}
    >
      <div className="rail">
        <div className="rail__brand">
          <BrandMark size={31} />
          <div>
            <a className="brand-word" href="#/today" aria-label="BENCH 首页">
              BENCH
            </a>
            <span className="brand-sub">PERSONAL LAB</span>
          </div>
        </div>

        <nav className="rail__nav" aria-label="主导航">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = item.key === view
            return (
              <a
                key={item.key}
                href={`#/${item.key}`}
                className={`rail__link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                title={`${item.label} · ${item.english}`}
                aria-label={item.label}
              >
                <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                <span>{item.label}</span>
                <span className="rail__index">{String(navItems.indexOf(item) + 1).padStart(2, '0')}</span>
              </a>
            )
          })}
        </nav>

        <div className="rail__foot">
          <div className="rail__status" title={railStatus[syncStatus].label}>
            <span className="status-dot" data-tone={railStatus[syncStatus].tone} />
            <span>{railStatus[syncStatus].label}</span>
          </div>
          <div className="rail__avatar" aria-label="研究者">
            研
          </div>
        </div>
      </div>
    </GlassSurface>
  )
}
