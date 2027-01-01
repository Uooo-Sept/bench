import { GlassSurface } from 'nico-glass-kit'
import type { ViewKey } from '../data/demo'
import { railOptics } from '../glass'
import { navItems } from '../navigation'

type MobileNavProps = {
  view: ViewKey
}

export function MobileNav({ view }: MobileNavProps) {
  return (
    <GlassSurface
      as="nav"
      aria-label="主导航"
      className="mobile-nav-panel"
      cornerRadius={24}
      optics={railOptics}
      elasticity={0.04}
      highlightIntensity={0.8}
    >
      <div className="mobile-nav">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = item.key === view
          return (
            <a
              key={item.key}
              href={`#/${item.key}`}
              className={`mobile-nav__item${isActive ? ' is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
              <span>{item.label}</span>
            </a>
          )
        })}
      </div>
    </GlassSurface>
  )
}
