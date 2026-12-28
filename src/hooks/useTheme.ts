import { useCallback, useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark'
const STORAGE_KEY = 'bench.theme.v1'

function initialTheme(): ThemeMode {
  const fromDocument = document.documentElement.dataset.theme
  if (fromDocument === 'light' || fromDocument === 'dark') return fromDocument
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'dark') return 'dark'
  } catch {
    // Fall through to the default light theme.
  }
  return 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => initialTheme())

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    document
      .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#070b18' : '#e8f0ff')
    try {
      window.localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Theme still works within the current page.
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }, [])

  return { theme, toggleTheme }
}
