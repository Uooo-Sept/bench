import { useCallback, useEffect, useState } from 'react'
import { GlassProvider, GlassSurface } from 'nico-glass-kit'
import { CommandPalette } from './components/CommandPalette'
import { MobileNav } from './components/MobileNav'
import { Rail } from './components/Rail'
import { Scene } from './components/Scene'
import { SettingsPanel } from './components/SettingsPanel'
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
import { useGitHubActivity } from './hooks/useGitHubActivity'
import { useGitHubTasks } from './hooks/useGitHubTasks'
import { useHashView } from './hooks/useHashView'
import { useMediaQuery } from './hooks/useMediaQuery'
import { useStoredState } from './hooks/useStoredState'
import { useZoteroItems } from './hooks/useZoteroItems'
import { describeConnection } from './lib/connection'
import { verifyGitHub, type GitHubConfig } from './lib/github'
import { verifyZotero, type ZoteroConfig } from './lib/zotero'
import { viewMeta } from './navigation'

function stamp() {
  return new Date().toISOString()
}

function makeTask(title: string): TaskItem {
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `task-${Date.now()}`
  return { id, title, tag: '收件箱', due: '今天', done: false, updatedAt: stamp() }
}

export default function App() {
  const { view, navigate } = useHashView()
  const [tasks, setTasks] = useStoredState<TaskItem[]>('bench.tasks.v1', initialTasks)
  const [githubConfig, setGithubConfig] = useStoredState<GitHubConfig | null>(
    'bench.github.v1',
    null,
  )
  const [zoteroConfig, setZoteroConfig] = useStoredState<ZoteroConfig | null>(
    'bench.zotero.v1',
    null,
  )
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const isMobile = useMediaQuery('(max-width: 760px)')
  const { status: syncStatus, error: syncError } = useGitHubTasks(
    githubConfig,
    tasks,
    setTasks,
  )
  const activity = useGitHubActivity(githubConfig, view === 'github')
  const zotero = useZoteroItems(zoteroConfig)
  const connection = describeConnection(syncStatus, Boolean(githubConfig), zotero.status, Boolean(zoteroConfig))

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

  const toggleTask = useCallback(
    (id: string) => {
      setTasks((current) =>
        current.map((task) =>
          task.id === id ? { ...task, done: !task.done, updatedAt: stamp() } : task,
        ),
      )
    },
    [setTasks],
  )

  const addTask = useCallback(
    (title: string) => {
      setTasks((current) => [...current, makeTask(title)])
    },
    [setTasks],
  )

  const connectGitHub = useCallback(
    async (next: GitHubConfig) => {
      const verified = await verifyGitHub(next)
      setGithubConfig({
        token: next.token.trim(),
        dataRepo: verified.dataRepo,
        codeRepo: next.codeRepo?.trim() ? verified.codeRepo : '',
      })
    },
    [setGithubConfig],
  )

  const disconnectGitHub = useCallback(() => {
    setGithubConfig(null)
  }, [setGithubConfig])

  const connectZotero = useCallback(
    async (next: ZoteroConfig) => {
      await verifyZotero(next)
      setZoteroConfig({ userId: next.userId.trim(), apiKey: next.apiKey.trim() })
    },
    [setZoteroConfig],
  )

  const disconnectZotero = useCallback(() => {
    setZoteroConfig(null)
  }, [setZoteroConfig])

  return (
    <GlassProvider
      quality={isMobile ? 'medium' : 'high'}
      overLight
      lensMapRasterScale={isMobile ? 0.22 : 0.32}
    >
      <Scene />
      <div className="app">
        <Rail view={view} connection={connection} />
        <TopBar
          onSearch={() => setPaletteOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          connection={connection}
        />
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
                {view === 'literature' ? (
                  <LiteratureView
                    items={zotero.items}
                    loading={zotero.status === 'connecting'}
                    error={zotero.error}
                  />
                ) : null}
                {view === 'manuscript' ? <ManuscriptView /> : null}
                {view === 'github' ? (
                  <GitHubView
                    items={activity.items}
                    commits={activity.commits}
                    repoName={activity.repoName}
                    live={activity.live}
                    loading={activity.loading}
                    error={activity.error}
                  />
                ) : null}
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
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        githubConfig={githubConfig}
        githubStatus={syncStatus}
        githubError={syncError}
        onConnectGitHub={connectGitHub}
        onDisconnectGitHub={disconnectGitHub}
        zoteroConfig={zoteroConfig}
        zoteroStatus={zotero.status}
        zoteroError={zotero.error}
        onConnectZotero={connectZotero}
        onDisconnectZotero={disconnectZotero}
      />
    </GlassProvider>
  )
}
