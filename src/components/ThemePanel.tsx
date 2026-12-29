import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import { overlayOptics } from '../glass'
import type { PaletteId, ThemeMode } from '../lib/themes'
import { ThemeChooser } from './ThemeChooser'

type ThemePanelProps = {
  mode: ThemeMode
  palette: PaletteId
  onModeChange: (mode: ThemeMode) => void
  onPaletteChange: (palette: PaletteId) => void
  onClose: () => void
}

export function ThemePanel({
  mode,
  palette,
  onModeChange,
  onPaletteChange,
  onClose,
}: ThemePanelProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return createPortal(
    <div
      className="settings-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <GlassSurface
        role="dialog"
        aria-modal="true"
        aria-labelledby="theme-panel-title"
        className="settings-panel theme-panel"
        cornerRadius={30}
        optics={overlayOptics}
        elasticity={0.04}
        highlightIntensity={0.9}
      >
        <div className="settings theme-lab">
          <header className="settings__head">
            <div>
              <p className="eyebrow">MATERIAL / SCENE / LIGHT</p>
              <h2 id="theme-panel-title">主题实验台</h2>
            </div>
            <button className="settings__close" type="button" onClick={onClose} aria-label="关闭">
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <ThemeChooser
            mode={mode}
            palette={palette}
            onModeChange={onModeChange}
            onPaletteChange={onPaletteChange}
          />
        </div>
      </GlassSurface>
    </div>,
    document.body,
  )
}
