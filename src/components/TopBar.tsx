import { Search, Settings } from 'lucide-react'
import { GlassSurface } from 'nico-glass-kit'
import { project } from '../data/demo'
import { topbarOptics } from '../glass'
import type { SyncStatus } from '../hooks/useGitHubTasks'
import { useClock } from '../hooks/useClock'
import { BrandMark } from './BrandMark'

type TopBarProps = {
  onSearch: () => void
  onOpenSettings: () => void
  syncStatus: SyncStatus
}

function dotTone(status: SyncStatus) {
  if (status === 'synced') return 'ok'
  if (status === 'error') return 'error'
  if (status === 'demo') return 'demo'
  return 'busy'
}

export function TopBar({ onSearch, onOpenSettings, syncStatus }: TopBarProps) {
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
      cornerRadius={28}
      optics={topbarOptics}
      elasticity={0.05}
      highlightIntensity={0.8}
    >
      <div className="topbar">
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
            className="settings-trigger"
            type="button"
            onClick={onOpenSettings}
            aria-label={syncStatus === 'demo' ? '连接 GitHub' : 'GitHub 连接设置'}
          >
            <Settings size={16} strokeWidth={1.7} aria-hidden="true" />
            {syncStatus !== 'demo' ? (
              <span className="settings-trigger__dot" data-tone={dotTone(syncStatus)} aria-hidden="true" />
            ) : null}
          </button>
        </div>
      </div>
    </GlassSurface>
  )
}
