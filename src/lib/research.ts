import type { StageItem, StageState } from '../data/demo'
import { project as defaultProject, stages as defaultStages } from '../data/demo'

export type ResearchData = {
  question: string
  model: string
  stages: StageItem[]
  updatedAt?: string
}

export type ProjectView = {
  name: string
  shortName: string
  kicker: string
  phase: string
  phaseNumber: number
  phaseTotal: number
  question: string
  nextPhase: string
  model: string
}

export const defaultResearch: ResearchData = {
  question: defaultProject.question,
  model: 'ecModel v0.4',
  stages: defaultStages.map((stage) => ({ ...stage })),
}

export function deriveProject(research: ResearchData): ProjectView {
  const current =
    research.stages.find((stage) => stage.state === 'current') ??
    research.stages.find((stage) => stage.state === 'next') ??
    research.stages[0]
  const next = current
    ? research.stages.find((stage) => stage.id > current.id)
    : undefined
  return {
    name: defaultProject.name,
    shortName: defaultProject.shortName,
    kicker: defaultProject.kicker,
    phase: current?.label ?? '—',
    phaseNumber: current?.id ?? 1,
    phaseTotal: research.stages.length || defaultStages.length,
    question: research.question || defaultProject.question,
    nextPhase: next?.label ?? '—',
    model: research.model || 'ecModel v0.4',
  }
}

const STAGE_STATES: StageState[] = ['done', 'current', 'next']

export function normalizeResearch(value: unknown): ResearchData | null {
  if (!value || typeof value !== 'object') return null
  const input = value as {
    question?: unknown
    model?: unknown
    stages?: unknown
    updatedAt?: unknown
  }
  if (!Array.isArray(input.stages)) return null

  const stages: StageItem[] = []
  for (const raw of input.stages) {
    if (!raw || typeof raw !== 'object') return null
    const stage = raw as { id?: unknown; label?: unknown; state?: unknown; detail?: unknown }
    if (
      typeof stage.id !== 'number' ||
      typeof stage.label !== 'string' ||
      typeof stage.state !== 'string' ||
      !STAGE_STATES.includes(stage.state as StageState)
    ) {
      return null
    }
    stages.push({
      id: stage.id,
      label: stage.label,
      state: stage.state as StageState,
      ...(typeof stage.detail === 'string' ? { detail: stage.detail } : {}),
    })
  }
  if (!stages.length) return null

  return {
    question:
      typeof input.question === 'string' && input.question.trim()
        ? input.question
        : defaultProject.question,
    model: typeof input.model === 'string' ? input.model : 'ecModel v0.4',
    stages,
    ...(typeof input.updatedAt === 'string' ? { updatedAt: input.updatedAt } : {}),
  }
}
