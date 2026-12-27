import { useCallback, useEffect, useState } from 'react'
import { GlassProvider, GlassSurface } from 'nico-glass-kit'
import { CommandPalette } from './components/CommandPalette'
import { MobileNav } from './components/MobileNav'
import { Rail } from './components/Rail'
import { Scene } from './components/Scene'
import { TopBar } from './components/TopBar'
import { ExperimentsView } from './components/views/ExperimentsView'
import { GitHubView } from './components/views/GitHubView'
import { LiteratureView } from './components/views/LiteratureView'
import { ManuscriptView } from './components/views/ManuscriptView'
import { ResearchView } from './components/views/ResearchView'
import { TodayView } from './components/views/TodayView'
import { WeeklyView } from './components/views/WeeklyView'
import { initialTasks, type TaskItem, type ViewKey } from './data/demo'
import { panelOptics } from './glass'
import { useHashView } from './hooks/useHashView'
import { useMediaQuery } from './hooks/useMediaQuery'
import { useStoredState } from './hooks/useStoredState'
import { viewMeta } from './navigation'

function makeTask(title: string): TaskItem {
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `task-${Date.now()}`
  return { id, title, tag: '收件箱', due: '今天', done: false }
}

export default function App() {
  const { view, navigate } = useHashView()
  const [tasks, setTasks] = useStoredState<TaskItem[]>('bench.tasks.v1', initialTasks)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const isMobile = useMediaQuery('(max-width: 760px)')

  useEffect(() => {
    document.title = `BENCH — ${viewMeta[view].title}`
  }, [view])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const toggleTask = useCallback((id: string) => {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))
  }, [setTasks])

  const addTask = useCallback((title: string) => {
    setTasks((current) => [...current, makeTask(title)])
  }, [setTasks])

  return (
    <GlassProvider
      quality={isMobile ? 'medium' : 'high'}
      overLight
      lensMapRasterScale={isMobile ? 0.22 : 0.32}
    >
      <Scene />
      <div className="app">
        <Rail view={view} />
        <TopBar onSearch={() => setPaletteOpen(true)} />
        <main className="stage-wrap">
          <GlassSurface
            className="stage-panel"
            cornerRadius={34}
            optics={panelOptics}
            elasticity={0.06}
            highlightIntensity={0.8}
          >
            <div className="stage">
              <div className="view-swap" key={view}>
                {view === 'today' ? (
                  <TodayView tasks={tasks} onToggleTask={toggleTask} onAddTask={addTask} />
                ) : null}
                {view === 'experiments' ? <ExperimentsView /> : null}
                {view === 'research' ? <ResearchView /> : null}
                {view === 'literature' ? <LiteratureView /> : null}
                {view === 'manuscript' ? <ManuscriptView /> : null}
                {view === 'github' ? <GitHubView /> : null}
                {view === 'weekly' ? <WeeklyView /> : null}
              </div>
            </div>
          </GlassSurface>
        </main>
        <MobileNav view={view} />
      </div>
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
      />
    </GlassProvider>
  )
}
