import { Bell, Sparkles } from 'lucide-react'
import {
  aiBrief,
  feed,
  project,
  stages,
  type TaskItem,
} from '../../data/demo'
import { useClock } from '../../hooks/useClock'
import { LatestFeed } from '../LatestFeed'
import { StageRail } from '../StageRail'
import { TaskList } from '../TaskList'

type TodayViewProps = {
  tasks: TaskItem[]
  onToggleTask: (id: string) => void
  onAddTask: (title: string) => void
}

export function TodayView({ tasks, onToggleTask, onAddTask }: TodayViewProps) {
  const now = useClock()
  const enDate = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(now)
    .replace(',', '')
    .toUpperCase()
  const openCount = tasks.filter((task) => !task.done).length
  const reminder = tasks.find((task) => task.urgent && !task.done)

  return (
    <div className="view view--today">
      <header className="today-head">
        <div className="today-head__main">
          <p className="eyebrow">{enDate}</p>
          <h1 className="today-head__title">今天</h1>
          <div className="today-head__meta">
            <span>{openCount} 件待办</span>
            <span className="meta-sep" aria-hidden="true" />
            <span>
              第 {project.phaseNumber} / {project.phaseTotal} 阶段 · {project.phase}
            </span>
          </div>
        </div>
        <div className="today-head__question">
          <p className="eyebrow">当前问题</p>
          <p className="question serif">{project.question}</p>
        </div>
      </header>

      <div className="daily-brief">
        <span className="daily-brief__label">
          <Sparkles size={14} strokeWidth={1.8} aria-hidden="true" />
          AI 摘要
        </span>
        <p>{aiBrief}</p>
      </div>

      {reminder ? (
        <div className="reminder-line">
          <Bell size={14} strokeWidth={1.8} aria-hidden="true" />
          <span className="reminder-line__time">{reminder.due}</span>
          <span>{reminder.title}</span>
        </div>
      ) : null}

      <div className="today-grid">
        <TaskList tasks={tasks} onToggle={onToggleTask} onAdd={onAddTask} />
        <LatestFeed items={feed} />
      </div>

      <StageRail stages={stages} phaseNumber={project.phaseNumber} phaseTotal={project.phaseTotal} />
    </div>
  )
}
