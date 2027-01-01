import { GlassSurface } from 'nico-glass-kit'
import type { ViewKey } from '../data/demo'
import type { ConnectionState } from '../lib/connection'
import { railOptics } from '../glass'
import { navItems } from '../navigation'
import { BrandMark } from './BrandMark'

type RailProps = {
  view: ViewKey
  connection: ConnectionState
}

export function Rail({ view, connection }: RailProps) {
  return (
    <GlassSurface
      as="aside"
      className="rail-panel"
      cornerRadius={24}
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
          <div className="rail__status" title={connection.detail}>
            <span className="status-dot" data-tone={connection.tone} />
            <span>{connection.label}</span>
          </div>
          <div className="rail__avatar" aria-label="研究者">
            研
          </div>
        </div>
      </div>
    </GlassSurface>
  )
}
