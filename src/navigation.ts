import {
  FlaskConical,
  Github,
  LibraryBig,
  PenLine,
  Presentation,
  Sparkles,
  SunMedium,
  Waypoints,
  type LucideIcon,
} from 'lucide-react'
import type { ViewKey } from './data/demo'

export type NavItem = {
  key: ViewKey
  label: string
  english: string
  icon: LucideIcon
}

export const navItems: NavItem[] = [
  { key: 'today', label: '今日', english: 'TODAY', icon: SunMedium },
  { key: 'experiments', label: '实验', english: 'RUNS', icon: FlaskConical },
  { key: 'research', label: '研究', english: 'SPINE', icon: Waypoints },
  { key: 'literature', label: '文献', english: 'LIBRARY', icon: LibraryBig },
  { key: 'meetings', label: '组会', english: 'MEETING', icon: Presentation },
  { key: 'manuscript', label: '手稿', english: 'PAPER', icon: PenLine },
  { key: 'github', label: 'GitHub', english: 'REPO', icon: Github },
  { key: 'weekly', label: '周报', english: 'WEEKLY', icon: Sparkles },
]

export const viewMeta: Record<ViewKey, { title: string; kicker: string }> = {
  today: { title: '今天', kicker: 'TODAY' },
  experiments: { title: '实验簿', kicker: 'OFFLINE FERMENTATION' },
  research: { title: '研究脊柱', kicker: 'QUESTION → EVIDENCE' },
  literature: { title: '文献', kicker: 'ZOTERO LIBRARY' },
  meetings: { title: '组会', kicker: 'MEETING FEEDBACK' },
  manuscript: { title: '手稿', kicker: 'WORD · IN PROGRESS' },
  github: { title: 'GitHub', kicker: 'VERSION / DISCUSSIONS' },
  weekly: { title: '周报', kicker: 'AI REVIEW' },
}
