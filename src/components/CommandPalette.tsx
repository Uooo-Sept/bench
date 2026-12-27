import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CornerDownLeft, Search } from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import type { ViewKey } from '../data/demo'
import { overlayOptics } from '../glass'
import { navItems } from '../navigation'

type CommandPaletteProps = {
  open: boolean
  onClose: () => void
  onNavigate: (view: ViewKey) => void
}

export function CommandPalette({ open, onClose, onNavigate }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return navItems
    return navItems.filter((item) =>
      `${item.label} ${item.english} ${item.key}`.toLowerCase().includes(q),
    )
  }, [query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    window.setTimeout(() => inputRef.current?.focus(), 30)
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActive((current) => (items.length ? (current + 1) % items.length : 0))
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActive((current) =>
          items.length ? (current - 1 + items.length) % items.length : 0,
        )
      }
      if (event.key === 'Enter' && items[active]) {
        event.preventDefault()
        onNavigate(items[active].key)
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active, items, onClose, onNavigate, open])

  if (!open) return null

  return createPortal(
    <div
      className="palette-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <GlassSurface
        role="dialog"
        aria-modal="true"
        aria-label="搜索与跳转"
        className="palette"
        cornerRadius={28}
        optics={overlayOptics}
        overLight
        elasticity={0.04}
        highlightIntensity={0.9}
      >
        <div className="palette__search">
          <Search size={18} strokeWidth={1.8} aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="跳转到视图…"
            aria-label="搜索"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd>ESC</kbd>
        </div>
        <div className="palette__results" role="listbox" aria-label="搜索结果">
          {items.length ? (
            items.map((item, index) => {
              const Icon = item.icon
              return (
                <button
                  type="button"
                  key={item.key}
                  role="option"
                  aria-selected={index === active}
                  className={`palette__item${index === active ? ' is-active' : ''}`}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => {
                    onNavigate(item.key)
                    onClose()
                  }}
                >
                  <span className="palette__icon">
                    <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="palette__label">{item.label}</span>
                  <span className="palette__english">{item.english}</span>
                  {index === active ? (
                    <CornerDownLeft size={14} strokeWidth={1.7} aria-hidden="true" />
                  ) : null}
                </button>
              )
            })
          ) : (
            <div className="palette__empty">没有找到。试试“实验”或“周报”。</div>
          )}
        </div>
      </GlassSurface>
    </div>,
    document.body,
  )
}
