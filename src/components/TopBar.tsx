import {
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Search,
  Settings,
  Sun,
} from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import type { ProjectView } from '../lib/research'
import { topbarOptics } from '../glass'
import type { ConnectionState } from '../lib/connection'
import { useClock } from '../hooks/useClock'
import { BrandMark } from './BrandMark'

type TopBarProps = {
  project: ProjectView
  onSearch: () => void
  onOpenSettings: () => void
  connection: ConnectionState
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onOpenTheme: () => void
  railCollapsed: boolean
  onToggleRail: () => void
  notebookCollapsed: boolean
  onToggleNotebook: () => void
}

export function TopBar({
  project,
  onSearch,
  onOpenSettings,
  connection,
  theme,
  onToggleTheme,
  onOpenTheme,
  railCollapsed,
  onToggleRail,
  notebookCollapsed,
  onToggleNotebook,
}: TopBarProps) {
  const now = useClock()
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform)
  const shortcut = isMac ? '⌘K' : 'Ctrl K'
  const time = new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now)
  const date = `${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${new Intl.DateTimeFormat('zh-CN', { weekday: 'short' }).format(now)}`

  return (
    <GlassSurface
      as="header"
      className="topbar-panel"
      cornerRadius={20}
      optics={topbarOptics}
      elasticity={0.05}
      highlightIntensity={0.8}
    >
      <div className="topbar">
        <div className="topbar__left">
          <button
            className="rail-toggle"
            type="button"
            onClick={onToggleRail}
            aria-label={railCollapsed ? '展开左侧栏' : '收起左侧栏'}
            aria-expanded={!railCollapsed}
            title={railCollapsed ? '展开左侧栏' : '收起左侧栏'}
          >
            {railCollapsed ? (
              <PanelLeftOpen size={16} strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={16} strokeWidth={1.7} aria-hidden="true" />
            )}
          </button>

          <a className="topbar__mobile-brand" href="#/today" aria-label="BENCH 首页">
            <BrandMark size={25} />
            <span>BENCH</span>
          </a>

          <a className="topbar__project" href="#/research" aria-label="查看当前研究进度">
            <span className="topbar__project-name">{project.name}</span>
            <span className="topbar__project-phase">
              <span className="phase-pip" />
              {project.phase}
            </span>
          </a>
        </div>

        <button className="search-trigger" type="button" onClick={onSearch}>
          <Search size={16} strokeWidth={1.8} aria-hidden="true" />
          <span className="search-trigger__label">搜索 / 跳转</span>
          <kbd>{shortcut}</kbd>
        </button>

        <div className="topbar__tools">
          <div className="topbar__clock" aria-label={`${date} ${time}`}>
            <span className="topbar__time">{time}</span>
            <span className="topbar__date">{date}</span>
          </div>
          <button
            className="theme-trigger notebook-toggle"
            type="button"
            onClick={onToggleNotebook}
            aria-label={notebookCollapsed ? '展开笔记' : '收起笔记'}
            aria-expanded={!notebookCollapsed}
            title={notebookCollapsed ? '展开笔记' : '收起笔记'}
          >
            {notebookCollapsed ? (
              <PanelRightOpen size={16} strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <PanelRightClose size={16} strokeWidth={1.7} aria-hidden="true" />
            )}
          </button>
          <button
            className="theme-trigger"
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? (
              <Sun size={16} strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <Moon size={16} strokeWidth={1.7} aria-hidden="true" />
            )}
          </button>
          <button
            className="theme-trigger"
            type="button"
            onClick={onOpenTheme}
            aria-label="打开主题选项"
            title="主题"
          >
            <Palette size={16} strokeWidth={1.7} aria-hidden="true" />
          </button>
          <button
            className="settings-trigger"
            type="button"
            onClick={onOpenSettings}
            aria-label="BENCH 设置与提醒"
          >
            <Settings size={16} strokeWidth={1.7} aria-hidden="true" />
            {connection.tone !== 'demo' ? (
              <span className="settings-trigger__dot" data-tone={connection.tone} aria-hidden="true" />
            ) : null}
          </button>
        </div>
      </div>
    </GlassSurface>
  )
}
