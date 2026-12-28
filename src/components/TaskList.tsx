import { useEffect, useRef, useState } from 'react'
import { Check, Moon, Plus } from 'lucide-react'
import type { TaskItem } from '../data/demo'

type TaskListProps = {
  tasks: TaskItem[]
  onToggle: (id: string) => void
  onAdd: (title: string) => void
  onPlanTomorrow: () => void
}

export function TaskList({ tasks, onToggle, onAdd, onPlanTomorrow }: TaskListProps) {
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const openCount = tasks.filter((task) => !task.done).length
  const ordered = [...tasks].sort((a, b) => Number(a.done) - Number(b.done))

  useEffect(() => {
    if (adding) inputRef.current?.focus()
  }, [adding])

  const close = () => {
    setAdding(false)
    setDraft('')
  }

  const submit = () => {
    const title = draft.trim()
    if (!title) {
      close()
      return
    }
    onAdd(title)
    close()
  }

  return (
    <section className="task-section" aria-labelledby="next-heading">
      <header className="section-head">
        <div className="section-head__title">
          <h2 id="next-heading">下一步</h2>
          <span className="count">{String(openCount).padStart(2, '0')}</span>
        </div>
        <div className="task-actions">
          <button
            className="text-button"
            type="button"
            onClick={onPlanTomorrow}
          >
            <Moon size={14} strokeWidth={1.7} aria-hidden="true" />
            今晚列明天
          </button>
          <button className="text-button" type="button" onClick={() => setAdding(true)}>
            <Plus size={15} strokeWidth={1.8} aria-hidden="true" />
            新任务
          </button>
        </div>
      </header>

      <div className="task-list">
        {adding ? (
          <div className="task-row task-row--new">
            <span className="task-row__num">--</span>
            <span className="task-check task-check--draft" aria-hidden="true" />
            <input
              ref={inputRef}
              className="task-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  submit()
                }
                if (event.key === 'Escape') close()
              }}
              onBlur={() => {
                if (!draft.trim()) close()
              }}
              placeholder="写下一件事，按 Enter 保存"
              aria-label="新任务"
            />
            <span className="task-row__due">今天</span>
          </div>
        ) : null}

        {!ordered.length && !adding ? (
          <p className="task-empty">今天还没有待办。</p>
        ) : null}

        {ordered.map((task, index) => (
          <div
            key={task.id}
            className={`task-row${task.done ? ' is-done' : ''}${task.urgent ? ' is-urgent' : ''}`}
          >
            <span className="task-row__num">{String(index + 1).padStart(2, '0')}</span>
            <button
              type="button"
              className={`task-check${task.done ? ' is-checked' : ''}`}
              aria-label={task.done ? `标记为未完成：${task.title}` : `完成：${task.title}`}
              aria-pressed={task.done}
              onClick={() => onToggle(task.id)}
            >
              {task.done ? <Check size={13} strokeWidth={2.6} aria-hidden="true" /> : null}
            </button>
            <div className="task-row__body">
              <span className="task-row__title">{task.title}</span>
              <span className="task-row__tag">{task.tag}</span>
            </div>
            <span className="task-row__due">{task.due}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
