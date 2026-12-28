import { useCallback, useLayoutEffect, useState } from 'react'
import { isPaletteId, type PaletteId, type ThemeMode } from '../lib/themes'

const MODE_KEY = 'bench.theme.v1'
const PALETTE_KEY = 'bench.palette.v1'

function initialMode(): ThemeMode {
  const fromDocument = document.documentElement.dataset.theme
  if (fromDocument === 'light' || fromDocument === 'dark') return fromDocument
  try {
    const stored = window.localStorage.getItem(MODE_KEY)
    if (stored === 'dark') return 'dark'
  } catch {
    // Fall through to the default light theme.
  }
  return 'light'
}

function initialPalette(): PaletteId {
  const fromDocument = document.documentElement.dataset.palette
  if (isPaletteId(fromDocument)) return fromDocument
  try {
    const stored = window.localStorage.getItem(PALETTE_KEY)
    if (isPaletteId(stored)) return stored
  } catch {
    // Fall through to the default palette.
  }
  return 'aurora'
}

export function useTheme() {
  const [mode, setModeState] = useState<ThemeMode>(() => initialMode())
  const [palette, setPaletteState] = useState<PaletteId>(() => initialPalette())

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = mode
    document.documentElement.dataset.palette = palette
    document.documentElement.style.colorScheme = mode
    document
      .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
      ?.setAttribute('content', mode === 'dark' ? '#060a18' : '#e8f0ff')
    try {
      window.localStorage.setItem(MODE_KEY, mode)
      window.localStorage.setItem(PALETTE_KEY, palette)
    } catch {
      // Theme still works within the current page.
    }
  }, [mode, palette])

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next)
  }, [])

  const setPalette = useCallback((next: PaletteId) => {
    setPaletteState(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setModeState((current) => (current === 'light' ? 'dark' : 'light'))
  }, [])

  return { mode, palette, toggleTheme, setMode, setPalette }
}
