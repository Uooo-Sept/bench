import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Check, Moon, Palette, Sun, X } from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import { overlayOptics } from '../glass'
import {
  THEME_PRESETS,
  paletteName,
  type PaletteId,
  type ThemeMode,
} from '../lib/themes'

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
              <h2 id="theme-panel-title">主题</h2>
            </div>
            <button className="settings__close" type="button" onClick={onClose} aria-label="关闭">
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <p className="settings__lede">
            先挑一套已经调好的材质：背景、纹理强度、强调色和表面光感都按主题配对过。
            再用下面的明暗开关看它在不同光线下的样子。
          </p>

          <div className="theme-mode" role="group" aria-label="明暗模式">
            <button
              type="button"
              className={`theme-mode__button${mode === 'light' ? ' is-active' : ''}`}
              onClick={() => onModeChange('light')}
              aria-pressed={mode === 'light'}
            >
              <Sun size={14} strokeWidth={1.7} aria-hidden="true" />
              浅色
            </button>
            <button
              type="button"
              className={`theme-mode__button${mode === 'dark' ? ' is-active' : ''}`}
              onClick={() => onModeChange('dark')}
              aria-pressed={mode === 'dark'}
            >
              <Moon size={14} strokeWidth={1.7} aria-hidden="true" />
              深色
            </button>
          </div>

          <div className="theme-list" role="listbox" aria-label="主题">
            {THEME_PRESETS.map((preset) => {
              const isActive = preset.id === palette
              const swatch = mode === 'light' ? preset.lightSwatch : preset.darkSwatch
              return (
                <button
                  type="button"
                  key={preset.id}
                  role="option"
                  aria-selected={isActive}
                  className={`theme-option${isActive ? ' is-active' : ''}`}
                  onClick={() => onPaletteChange(preset.id)}
                >
                  <span
                    className="theme-option__swatch"
                    style={{ background: swatch }}
                    aria-hidden="true"
                  />
                  <span className="theme-option__body">
                    <span className="theme-option__family">
                      {preset.label} · {preset.english}
                    </span>
                    <span className="theme-option__name">
                      {paletteName(preset, mode)}
                    </span>
                    <span className="theme-option__desc">{preset.description}</span>
                  </span>
                  {isActive ? (
                    <Check size={16} strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <span className="theme-option__dot" aria-hidden="true" />
                  )}
                </button>
              )
            })}
          </div>

          <p className="settings__hint theme-lab__note">
            <Palette size={12} strokeWidth={1.7} aria-hidden="true" />
            想改哪套主题的纹理、强调色或表面光感，直接和 BENCH 助手说；也可以再加一套。
          </p>
        </div>
      </GlassSurface>
    </div>,
    document.body,
  )
}
