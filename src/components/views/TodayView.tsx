import { useState } from 'react'
import { Bell, Sparkles } from 'lucide-react'
import type { FeedItem, StageItem, TaskItem } from '../../data/demo'
import { useClock } from '../../hooks/useClock'
import type { ProjectView } from '../../lib/research'
import { AIActionButton } from '../AIActionButton'
import { LatestFeed } from '../LatestFeed'
import { StageRail } from '../StageRail'
import { TaskList } from '../TaskList'
import { TomorrowPlanEditor } from '../TomorrowPlanEditor'

type TodayViewProps = {
  tasks: TaskItem[]
  project: ProjectView
  stages: StageItem[]
  feedItems: FeedItem[]
  onToggleTask: (id: string) => void
  onAddTask: (title: string) => void
  onAddTomorrowTasks: (titles: string[], due: string) => void
  aiBrief: string
  aiBriefIsSample: boolean
  aiConfigured: boolean
  aiBusy: boolean
  aiError: string | null
  onAIBriefAction: () => void
}

export function TodayView({
  tasks,
  project,
  stages,
  feedItems,
  onToggleTask,
  onAddTask,
  onAddTomorrowTasks,
  aiBrief,
  aiBriefIsSample,
  aiConfigured,
  aiBusy,
  aiError,
  onAIBriefAction,
}: TodayViewProps) {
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
  const [planOpen, setPlanOpen] = useState(false)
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
          {aiBriefIsSample ? <span className="ai-sample">示例</span> : null}
        </span>
        <p>{aiBrief}</p>
        <AIActionButton
          configured={aiConfigured}
          busy={aiBusy}
          label={aiBriefIsSample ? '生成' : '重新生成'}
          busyLabel="生成中…"
          onClick={onAIBriefAction}
        />
      </div>
      {aiError ? <p className="ai-error">{aiError}</p> : null}

      {reminder ? (
        <div className="reminder-line">
          <Bell size={14} strokeWidth={1.8} aria-hidden="true" />
          <span className="reminder-line__time">{reminder.due}</span>
          <span>{reminder.title}</span>
        </div>
      ) : null}

      <div className="today-grid">
        <TaskList
          tasks={tasks}
          onToggle={onToggleTask}
          onAdd={onAddTask}
          onPlanTomorrow={() => setPlanOpen(true)}
        />
        <LatestFeed items={feedItems} />
      </div>

      <StageRail stages={stages} phaseNumber={project.phaseNumber} phaseTotal={project.phaseTotal} />

      {planOpen ? (
        <TomorrowPlanEditor
          onClose={() => setPlanOpen(false)}
          onSave={onAddTomorrowTasks}
        />
      ) : null}
    </div>
  )
}
