import { useCallback, useEffect, useState } from 'react'
import { GlassProvider, GlassSurface } from 'nico-glass-kit'
import { CommandPalette } from './components/CommandPalette'
import { MobileNav } from './components/MobileNav'
import { NotebookPanel } from './components/NotebookPanel'
import { Rail } from './components/Rail'
import { Scene } from './components/Scene'
import { SettingsPanel, type SettingsTab } from './components/SettingsPanel'
import { ThemePanel } from './components/ThemePanel'
import { TopBar } from './components/TopBar'
import { ExperimentsView } from './components/views/ExperimentsView'
import { GitHubView } from './components/views/GitHubView'
import { LiteratureView } from './components/views/LiteratureView'
import { ManuscriptView } from './components/views/ManuscriptView'
import { MeetingsView } from './components/views/MeetingsView'
import { ResearchView } from './components/views/ResearchView'
import { TodayView } from './components/views/TodayView'
import { WeeklyView } from './components/views/WeeklyView'
import {
  aiBrief as sampleAIBrief,
  experiments as demoExperiments,
  initialTasks,
  weeklyReport as sampleWeeklyReport,
  type ExperimentItem,
  type PresentationItem,
  type TaskItem,
} from './data/demo'
import { panelOptics } from './glass'
import { useAIInsights } from './hooks/useAIInsights'
import { useGitHubExperiments } from './hooks/useGitHubExperiments'
import { useGitHubResearch } from './hooks/useGitHubResearch'
import { useGitHubActivity } from './hooks/useGitHubActivity'
import { useGitHubDiscovery } from './hooks/useGitHubDiscovery'
import { useGitHubNotebook } from './hooks/useGitHubNotebook'
import { useGitHubPresentations } from './hooks/useGitHubPresentations'
import { useGitHubTasks } from './hooks/useGitHubTasks'
import { useHashView } from './hooks/useHashView'
import { useNotificationSettings } from './hooks/useNotificationSettings'
import { useMediaQuery } from './hooks/useMediaQuery'
import { useStoredState } from './hooks/useStoredState'
import { useTheme } from './hooks/useTheme'
import { useZoteroItems } from './hooks/useZoteroItems'
import {
  dateKey,
  describeAIError,
  generateDailyInsight,
  generatePresentationFeedback,
  generateWeeklyReport,
  type AIConfig,
  type GeneratedWeeklyReport,
} from './lib/ai'
import { describeConnection } from './lib/connection'
import { buildLatestFeed, buildResearchEvidence } from './lib/overview'
import {
  describeGitHubError,
  verifyGitHub,
  type GitHubConfig,
} from './lib/github'
import { defaultNotebook, type NotebookData } from './lib/notebook'
import { defaultResearch, deriveProject, type ResearchData } from './lib/research'
import { verifyZotero, type ZoteroConfig } from './lib/zotero'
import { viewMeta } from './navigation'

function stamp() {
  return new Date().toISOString()
}

function makeTask(
  title: string,
  overrides?: Partial<Pick<TaskItem, 'tag' | 'due'>>,
): TaskItem {
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `task-${Date.now()}`
  return {
    id,
    title,
    tag: '收件箱',
    due: '今天',
    done: false,
    updatedAt: stamp(),
    ...overrides,
  }
}

export default function App() {
  const { view, navigate } = useHashView()
  const { mode, palette, toggleTheme, setMode, setPalette } = useTheme()
  const [tasks, setTasks] = useStoredState<TaskItem[]>('bench.tasks.v1', initialTasks)
  const [githubConfig, setGithubConfig] = useStoredState<GitHubConfig | null>(
    'bench.github.v1',
    null,
  )
  const [zoteroConfig, setZoteroConfig] = useStoredState<ZoteroConfig | null>(
    'bench.zotero.v1',
    null,
  )
  const [aiConfig, setAIConfig] = useStoredState<AIConfig | null>('bench.ai.v1', null)
  const [experimentRuns, setExperimentRuns] = useStoredState<ExperimentItem[]>(
    'bench.experiments.v1',
    demoExperiments,
  )
  const [research, setResearch] = useStoredState<ResearchData>(
    'bench.research.v1',
    defaultResearch,
  )
  const [notebook, setNotebook] = useStoredState<NotebookData>(
    'bench.notebook.v1',
    defaultNotebook,
  )
  const [presentations, setPresentations] = useStoredState<PresentationItem[]>(
    'bench.presentations.v1',
    [],
  )
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [themePanelOpen, setThemePanelOpen] = useState(false)
  const [railCollapsed, setRailCollapsed] = useStoredState<boolean>(
    'bench.railCollapsed.v1',
    false,
  )
  const [notebookCollapsed, setNotebookCollapsed] = useStoredState<boolean>(
    'bench.notebookCollapsed.v1',
    false,
  )
  const [settingsTab, setSettingsTab] = useState<SettingsTab>(() =>
    githubConfig ? 'github' : zoteroConfig ? 'zotero' : aiConfig ? 'ai' : 'github',
  )
  const [aiBusy, setAIBusy] = useState<'brief' | 'weekly' | null>(null)
  const [aiErrors, setAIErrors] = useState<{ brief?: string; weekly?: string }>({})
  const isMobile = useMediaQuery('(max-width: 760px)')
  const { status: syncStatus, error: syncError } = useGitHubTasks(
    githubConfig,
    tasks,
    setTasks,
  )
  const activity = useGitHubActivity(githubConfig, Boolean(githubConfig))
  const discovery = useGitHubDiscovery(githubConfig, view === 'github')
  const zotero = useZoteroItems(zoteroConfig)
  const { insights, saveInsights } = useAIInsights(githubConfig)
  const {
    settings: notificationSettings,
    saveSettings: saveNotificationSettings,
    error: notificationError,
  } = useNotificationSettings(githubConfig)
  const { error: experimentSyncError } = useGitHubExperiments(
    githubConfig,
    experimentRuns,
    setExperimentRuns,
  )
  const { error: researchSyncError } = useGitHubResearch(
    githubConfig,
    research,
    setResearch,
  )
  const { status: notebookStatus, error: notebookError } = useGitHubNotebook(
    githubConfig,
    notebook,
    setNotebook,
  )
  const { error: presentationSyncError } = useGitHubPresentations(
    githubConfig,
    presentations,
    setPresentations,
  )
  const project = deriveProject(research)
  const connection = describeConnection(syncStatus, Boolean(githubConfig), zotero.status, Boolean(zoteroConfig))
  const overviewInput = {
    hasGitHub: Boolean(githubConfig),
    githubLoading: activity.loading,
    githubLive: activity.live,
    githubError: activity.error,
    githubItems: activity.items,
    commits: activity.commits,
    experiments: experimentRuns,
    hasZotero: Boolean(zoteroConfig),
    zoteroStatus: zotero.status,
    papers: zotero.items,
    hasAI: Boolean(aiConfig),
    insights,
    now: new Date(),
  }
  const feedItems = buildLatestFeed(overviewInput)
  const researchEvidence = buildResearchEvidence(overviewInput)

  const todaysInsight = insights.daily?.date === dateKey(new Date()) ? insights.daily : null
  const brief = todaysInsight?.text ?? sampleAIBrief
  const briefIsSample = !todaysInsight
  const weekly = insights.weekly ?? (sampleWeeklyReport as GeneratedWeeklyReport)
  const weeklyIsSample = !insights.weekly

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

  const addTomorrowTasks = useCallback(
    (titles: string[], due: string) => {
      setTasks((current) => [
        ...current,
        ...titles.map((title) => makeTask(title, { tag: '明日', due })),
      ])
    },
    [setTasks],
  )

  const saveExperiment = useCallback(
    (next: ExperimentItem) => {
      setExperimentRuns((current) => {
        const exists = current.some((run) => run.id === next.id)
        return exists
          ? current.map((run) => (run.id === next.id ? next : run))
          : [...current, next]
      })
    },
    [setExperimentRuns],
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

  const saveAI = useCallback(
    async (next: AIConfig) => {
      setAIConfig({
        endpoint: next.endpoint.trim(),
        model: next.model.trim(),
        apiKey: next.apiKey.trim(),
      })
      setAIErrors({})
    },
    [setAIConfig],
  )

  const clearAI = useCallback(() => {
    setAIConfig(null)
    setAIErrors({})
  }, [setAIConfig])

  const openAISettings = useCallback(() => {
    setSettingsTab('ai')
    setSettingsOpen(true)
  }, [])

  const insightData = () => ({
    tasks,
    experiments: experimentRuns.filter((run) => !run.sample),
    research,
    github:
      githubConfig && activity.live
        ? { repoName: activity.repoName, items: activity.items, commits: activity.commits }
        : null,
    zotero: zoteroConfig && zotero.status === 'synced' ? zotero.items : null,
    now: new Date(),
  })

  const savePresentation = useCallback(
    (next: PresentationItem) => {
      setPresentations((current) => {
        const exists = current.some((item) => item.id === next.id)
        return exists
          ? current.map((item) => (item.id === next.id ? next : item))
          : [...current, next]
      })
    },
    [setPresentations],
  )

  const generatePresentationFeedbackFor = async (
    presentation: PresentationItem,
  ) => {
    if (!aiConfig) throw new Error('请先配置 AI。')
    const feedback = await generatePresentationFeedback(aiConfig, {
      ...insightData(),
      title: presentation.title,
      date: presentation.date,
      version: presentation.version,
      slides: presentation.slides,
    })
    const now = stamp()
    setPresentations((current) =>
      current.map((item) =>
        item.id === presentation.id
          ? { ...item, feedback, feedbackAt: now, updatedAt: now }
          : item,
      ),
    )
  }

  const generateMeetingDeck = async () => {
    const { buildMeetingDeck } = await import('./lib/deck')
    await buildMeetingDeck({
      project,
      stages: research.stages,
      tasks,
      experiments: experimentRuns,
      papers: zoteroConfig && zotero.status === 'synced' ? zotero.items : [],
      weekly: insights.weekly ?? null,
      now: new Date(),
    })
  }

  const generateBrief = async () => {
    if (!aiConfig) {
      openAISettings()
      return
    }
    setAIBusy('brief')
    setAIErrors((current) => ({ ...current, brief: undefined }))
    let daily
    try {
      daily = await generateDailyInsight(aiConfig, insightData())
    } catch (err) {
      setAIErrors((current) => ({ ...current, brief: describeAIError(err) }))
      setAIBusy(null)
      return
    }
    try {
      await saveInsights({ ...insights, daily })
    } catch (err) {
      setAIErrors((current) => ({
        ...current,
        brief: `已生成，但同步到 GitHub 失败：${describeGitHubError(err)}`,
      }))
    }
    setAIBusy(null)
  }

  const generateWeekly = async () => {
    if (!aiConfig) {
      openAISettings()
      return
    }
    setAIBusy('weekly')
    setAIErrors((current) => ({ ...current, weekly: undefined }))
    let report
    try {
      report = await generateWeeklyReport(aiConfig, insightData())
    } catch (err) {
      setAIErrors((current) => ({ ...current, weekly: describeAIError(err) }))
      setAIBusy(null)
      return
    }
    try {
      await saveInsights({ ...insights, weekly: report })
    } catch (err) {
      setAIErrors((current) => ({
        ...current,
        weekly: `已生成，但同步到 GitHub 失败：${describeGitHubError(err)}`,
      }))
    }
    setAIBusy(null)
  }

  return (
    <GlassProvider
      quality={isMobile ? 'medium' : 'high'}
      overLight={mode === 'light'}
      lensMapRasterScale={isMobile ? 0.22 : 0.32}
    >
      <Scene />
      <div
        className={`app${railCollapsed ? ' is-rail-collapsed' : ''}${notebookCollapsed ? ' is-notebook-collapsed' : ''}`}
      >
        <Rail view={view} connection={connection} />
        <TopBar
          project={project}
          onSearch={() => setPaletteOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          connection={connection}
          theme={mode}
          onToggleTheme={toggleTheme}
          onOpenTheme={() => setThemePanelOpen(true)}
          railCollapsed={railCollapsed}
          onToggleRail={() => setRailCollapsed((current) => !current)}
          notebookCollapsed={notebookCollapsed}
          onToggleNotebook={() => setNotebookCollapsed((current) => !current)}
        />
        <main className="stage-wrap">
          <GlassSurface
            className="stage-panel"
            cornerRadius={24}
            optics={panelOptics}
            elasticity={0.06}
            highlightIntensity={0.8}
          >
            <div className="stage">
              <div className="view-swap" key={view}>
                {view === 'today' ? (
                  <TodayView
                    tasks={tasks}
                    project={project}
                    stages={research.stages}
                    feedItems={feedItems}
                    onToggleTask={toggleTask}
                    onAddTask={addTask}
                    onAddTomorrowTasks={addTomorrowTasks}
                    aiBrief={brief}
                    aiBriefIsSample={briefIsSample}
                    aiConfigured={Boolean(aiConfig)}
                    aiBusy={aiBusy === 'brief'}
                    aiError={aiErrors.brief ?? null}
                    onAIBriefAction={generateBrief}
                  />
                ) : null}
                {view === 'experiments' ? (
                  <ExperimentsView
                    experiments={experimentRuns}
                    syncError={experimentSyncError}
                    onSave={saveExperiment}
                  />
                ) : null}
                {view === 'research' ? (
                  <ResearchView
                    project={project}
                    stages={research.stages}
                    research={research}
                    evidence={researchEvidence}
                    syncError={researchSyncError}
                    onSave={(next) => setResearch(next)}
                  />
                ) : null}
                {view === 'literature' ? (
                  <LiteratureView
                    items={zotero.items}
                    loading={zotero.status === 'connecting'}
                    error={zotero.error}
                  />
                ) : null}
                {view === 'meetings' ? (
                  <MeetingsView
                    presentations={presentations}
                    syncError={presentationSyncError}
                    aiConfigured={Boolean(aiConfig)}
                    onSave={savePresentation}
                    onGenerateFeedback={generatePresentationFeedbackFor}
                    onGenerateDeck={generateMeetingDeck}
                    onOpenAISettings={openAISettings}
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
                    discovery={discovery}
                  />
                ) : null}
                {view === 'weekly' ? (
                  <WeeklyView
                    report={weekly}
                    isSample={weeklyIsSample}
                    aiConfigured={Boolean(aiConfig)}
                    aiBusy={aiBusy === 'weekly'}
                    aiError={aiErrors.weekly ?? null}
                    onAIWeeklyAction={generateWeekly}
                  />
                ) : null}
              </div>
            </div>
          </GlassSurface>
        </main>
        {!notebookCollapsed ? (
          <NotebookPanel
            notebook={notebook}
            status={notebookStatus}
            error={notebookError}
            onChange={setNotebook}
            onCollapse={() => setNotebookCollapsed(true)}
          />
        ) : null}
        <MobileNav view={view} />
      </div>
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
      />
      {themePanelOpen ? (
        <ThemePanel
          mode={mode}
          palette={palette}
          onModeChange={setMode}
          onPaletteChange={setPalette}
          onClose={() => setThemePanelOpen(false)}
        />
      ) : null}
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
        aiConfig={aiConfig}
        onSaveAI={saveAI}
        onClearAI={clearAI}
        notificationConfig={notificationSettings}
        notificationError={notificationError}
        onSaveNotification={saveNotificationSettings}
        themeMode={mode}
        themePalette={palette}
        onThemeModeChange={setMode}
        onThemePaletteChange={setPalette}
        activeTab={settingsTab}
        onTabChange={setSettingsTab}
      />
    </GlassProvider>
  )
}
