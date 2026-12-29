import { Check, Moon, Palette, Sun } from 'lucide-react'
import {
  THEME_PRESETS,
  paletteName,
  type PaletteId,
  type ThemeMode,
} from '../lib/themes'

type ThemeChooserProps = {
  mode: ThemeMode
  palette: PaletteId
  onModeChange: (mode: ThemeMode) => void
  onPaletteChange: (palette: PaletteId) => void
}

export function ThemeChooser({
  mode,
  palette,
  onModeChange,
  onPaletteChange,
}: ThemeChooserProps) {
  return (
    <>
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
                <span className="theme-option__name">{paletteName(preset, mode)}</span>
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
    </>
  )
}
