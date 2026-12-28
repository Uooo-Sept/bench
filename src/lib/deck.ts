import PptxGenJS from 'pptxgenjs'
import type { ExperimentItem, PaperItem, StageItem, TaskItem } from '../data/demo'
import type { GeneratedWeeklyReport } from './ai'
import type { ProjectView } from './research'

const PAPER = 'F4F5EE'
const INK = '102520'
const MUTED = '61716C'
const LINE = 'CBD4CC'
const LIME = 'D7FF5D'
const DARK = '0B2521'
const HEAD = 'Aptos Display'
const BODY = 'Aptos'

type Slide = ReturnType<PptxGenJS['addSlide']>

export type MeetingDeckInput = {
  project: ProjectView
  stages: StageItem[]
  tasks: TaskItem[]
  experiments: ExperimentItem[]
  papers: PaperItem[]
  weekly?: GeneratedWeeklyReport | null
  now?: Date
}

function stampDate(date: Date) {
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

function compactDate(date: Date) {
  return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
}

function addRule(pptx: PptxGenJS, slide: Slide, x: number, y: number, w: number, color = LINE) {
  slide.addShape(pptx.ShapeType.rect, {
    x,
    y,
    w,
    h: 0.012,
    fill: { color },
    line: { color, width: 0 },
  })
}

function addChrome(pptx: PptxGenJS, slide: Slide, page: number, kicker: string) {
  slide.background = { color: PAPER }
  slide.addText(kicker, {
    x: 0.7,
    y: 0.38,
    w: 8.4,
    h: 0.24,
    fontFace: BODY,
    fontSize: 8,
    color: MUTED,
    charSpacing: 1.4,
    margin: 0,
  })
  slide.addText('BENCH', {
    x: 10.8,
    y: 0.38,
    w: 1.85,
    h: 0.24,
    fontFace: BODY,
    fontSize: 8,
    color: MUTED,
    align: 'right',
    charSpacing: 1.4,
    margin: 0,
  })
  addRule(pptx, slide, 0.7, 0.72, 11.93)
  addRule(pptx, slide, 0.7, 6.95, 11.93)
  slide.addText(String(page).padStart(2, '0'), {
    x: 12.2,
    y: 7.08,
    w: 0.45,
    h: 0.18,
    fontFace: BODY,
    fontSize: 8,
    color: MUTED,
    align: 'right',
    margin: 0,
  })
}

function contentSlide(pptx: PptxGenJS, page: number, kicker: string, title: string) {
  const slide = pptx.addSlide()
  addChrome(pptx, slide, page, kicker)
  slide.addText(title, {
    x: 0.7,
    y: 0.96,
    w: 11.4,
    h: 0.62,
    fontFace: HEAD,
    fontSize: 28,
    bold: true,
    color: INK,
    margin: 0,
    fit: 'shrink',
  })
  return slide
}

function addEmpty(slide: Slide, text: string) {
  slide.addText(text, {
    x: 0.7,
    y: 2.2,
    w: 11.9,
    h: 0.6,
    fontFace: BODY,
    fontSize: 15,
    color: MUTED,
    margin: 0,
  })
}

const STATE_LABEL = {
  done: '完成',
  current: '当前',
  next: '未开始',
} as const

function toTableRows(rows: string[][]) {
  return rows.map((row, rowIndex) =>
    row.map((text) => ({
      text,
      options: rowIndex === 0 ? { bold: true } : {},
    })),
  )
}

export async function buildMeetingDeck(input: MeetingDeckInput) {
  const now = input.now ?? new Date()
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_WIDE'
  pptx.author = 'BENCH'
  pptx.company = 'BENCH'
  pptx.subject = '组会汇报草稿'
  pptx.title = `${input.project.name} · 组会汇报草稿`
  pptx.revision = '1'

  const stages = input.stages
  const tasks = input.tasks.filter((task) => !task.sample)
  const openTasks = tasks.filter((task) => !task.done)
  const doneTasks = tasks.filter((task) => task.done)
  const experiments = input.experiments.filter((run) => !run.sample)
  const papers = input.papers
  const weekly = input.weekly ?? null

  // 01 / cover
  {
    const slide = pptx.addSlide()
    slide.background = { color: DARK }
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 9.15,
      y: 1.15,
      w: 4.25,
      h: 4.25,
      fill: { color: '153C36' },
      line: { color: '24554C', width: 1 },
    })
    slide.addText('BENCH / GROUP MEETING', {
      x: 0.72,
      y: 0.62,
      w: 7.5,
      h: 0.25,
      fontFace: BODY,
      fontSize: 8,
      color: LIME,
      charSpacing: 1.8,
      margin: 0,
    })
    addRule(pptx, slide, 0.72, 1.0, 5.2, LIME)
    slide.addText(input.project.name, {
      x: 0.72,
      y: 1.35,
      w: 8.1,
      h: 1.8,
      fontFace: HEAD,
      fontSize: 42,
      bold: true,
      color: 'FFFFFF',
      margin: 0,
      fit: 'shrink',
      lineSpacingMultiple: 0.9,
    })
    slide.addText(input.project.question, {
      x: 0.72,
      y: 3.45,
      w: 7.7,
      h: 1.0,
      fontFace: BODY,
      fontSize: 17,
      color: 'C6D5CD',
      margin: 0,
      fit: 'shrink',
    })
    slide.addText(
      [
        { text: '模型  ', options: { color: '7D9890' } },
        { text: input.project.model, options: { bold: true, color: 'FFFFFF' } },
        { text: '     阶段  ', options: { color: '7D9890' } },
        {
          text: `${input.project.phaseNumber}/${input.project.phaseTotal} · ${input.project.phase}`,
          options: { bold: true, color: 'FFFFFF' },
        },
      ],
      {
        x: 0.72,
        y: 5.82,
        w: 8.7,
        h: 0.35,
        fontFace: BODY,
        fontSize: 12,
        margin: 0,
      },
    )
    slide.addText(stampDate(now), {
      x: 10.3,
      y: 5.82,
      w: 2.2,
      h: 0.35,
      fontFace: BODY,
      fontSize: 12,
      color: 'C6D5CD',
      align: 'right',
      margin: 0,
    })
    slide.addText('01', {
      x: 10.35,
      y: 6.25,
      w: 2.1,
      h: 0.7,
      fontFace: HEAD,
      fontSize: 42,
      bold: true,
      color: '24554C',
      align: 'right',
      margin: 0,
    })
    slide.addNotes('由 BENCH 根据工作台数据自动生成。请在组会前核对事实、数值和结论。')
  }

  // 02 / question
  {
    const slide = contentSlide(pptx, 2, 'THE QUESTION', '现在要回答的问题')
    slide.addText(input.project.question, {
      x: 0.7,
      y: 1.82,
      w: 11.6,
      h: 2.8,
      fontFace: 'Georgia',
      fontSize: 31,
      color: INK,
      margin: 0,
      fit: 'shrink',
      lineSpacingMultiple: 1.05,
    })
    addRule(pptx, slide, 0.7, 4.92, 11.93)
    const facts = [
      ['模型', input.project.model],
      ['当前阶段', `${input.project.phaseNumber}/${input.project.phaseTotal} · ${input.project.phase}`],
      ['下一步', input.project.nextPhase],
    ]
    facts.forEach(([label, value], index) => {
      const x = 0.7 + index * 4.0
      slide.addText(label, {
        x,
        y: 5.2,
        w: 3.6,
        h: 0.24,
        fontFace: BODY,
        fontSize: 8,
        color: MUTED,
        charSpacing: 1.2,
        margin: 0,
      })
      slide.addText(value, {
        x,
        y: 5.52,
        w: 3.55,
        h: 0.55,
        fontFace: BODY,
        fontSize: 13,
        bold: true,
        color: INK,
        margin: 0,
        fit: 'shrink',
      })
    })
    slide.addNotes('把汇报开头压到这个问题上，先让听众知道这周要推进什么。')
  }

  // 03 / progress
  {
    const slide = contentSlide(pptx, 3, 'RESEARCH SPINE', '研究进度')
    if (!stages.length) {
      addEmpty(slide, '还没有阶段数据。')
    } else {
      const rows: string[][] = [['#', '阶段', '状态', '记录']]
      for (const stage of stages) {
        rows.push([
          String(stage.id).padStart(2, '0'),
          stage.label,
          STATE_LABEL[stage.state],
          stage.detail?.trim() || '—',
        ])
      }
      slide.addTable(toTableRows(rows), {
        x: 0.7,
        y: 1.78,
        w: 11.9,
        colW: [0.6, 3.0, 1.1, 7.2],
        border: { type: 'solid', color: LINE, pt: 0.6 },
        fontFace: BODY,
        fontSize: 11,
        color: INK,
        rowH: 0.46,
        margin: 0.08,
        valign: 'middle',
      })
    }
    slide.addNotes('阶段状态来自 BENCH 的研究脊柱，完成/当前/未开始一目了然。')
  }

  // 04 / tasks
  {
    const slide = contentSlide(pptx, 4, 'TODO / NEXT', '待办与推进')
    const summary = `未完成 ${openTasks.length} 项 · 已完成 ${doneTasks.length} 项`
    slide.addText(summary, {
      x: 0.7,
      y: 1.55,
      w: 8,
      h: 0.3,
      fontFace: BODY,
      fontSize: 10,
      color: MUTED,
      margin: 0,
    })
    if (!openTasks.length) {
      addEmpty(slide, '当前没有未完成任务。')
    } else {
      const rows: string[][] = [['截止', '任务', '标签']]
      for (const task of openTasks.slice(0, 8)) {
        rows.push([task.due || '—', task.title, task.tag || '—'])
      }
      slide.addTable(toTableRows(rows), {
        x: 0.7,
        y: 1.95,
        w: 11.9,
        colW: [1.3, 8.0, 2.6],
        border: { type: 'solid', color: LINE, pt: 0.6 },
        fontFace: BODY,
        fontSize: 11,
        color: INK,
        rowH: 0.44,
        margin: 0.08,
        valign: 'middle',
      })
    }
    slide.addNotes('未完成任务来自 BENCH 今日页；完成的任务不计入。')
  }

  // 05 / experiments
  {
    const slide = contentSlide(pptx, 5, 'RUNS / EVIDENCE', '实验记录')
    if (!experiments.length) {
      addEmpty(slide, '还没有真实实验记录。')
    } else {
      const rows: string[][] = [['日期', 'Run', '状态', '模型', '阶段']]
      for (const run of experiments.slice(0, 6)) {
        rows.push([
          run.date || '—',
          run.id,
          run.status || '—',
          run.model || '—',
          run.stage || '—',
        ])
      }
      slide.addTable(toTableRows(rows), {
        x: 0.7,
        y: 1.78,
        w: 11.9,
        colW: [0.95, 4.2, 1.9, 2.65, 2.2],
        border: { type: 'solid', color: LINE, pt: 0.6 },
        fontFace: BODY,
        fontSize: 10.5,
        color: INK,
        rowH: 0.44,
        margin: 0.08,
        valign: 'middle',
      })
    }
    slide.addNotes('实验记录只含元数据，CSV 与原始数据不进入 PPT。')
  }

  // 06 / literature
  {
    const slide = contentSlide(pptx, 6, 'LIBRARY / EVIDENCE', '文献与证据')
    if (!papers.length) {
      addEmpty(slide, '还没有可用的 Zotero 文献。')
    } else {
      const rows: string[][] = [['年份', '标题', '期刊']]
      for (const paper of papers.slice(0, 5)) {
        rows.push([paper.year || '—', paper.title, paper.journal || paper.tag || '—'])
      }
      slide.addTable(toTableRows(rows), {
        x: 0.7,
        y: 1.78,
        w: 11.9,
        colW: [0.8, 8.1, 3.0],
        border: { type: 'solid', color: LINE, pt: 0.6 },
        fontFace: BODY,
        fontSize: 10,
        color: INK,
        rowH: 0.5,
        margin: 0.08,
        valign: 'middle',
      })
    }
    slide.addNotes('文献来自 Zotero 同步结果。')
  }

  // 07 / weekly
  if (weekly) {
    const slide = contentSlide(pptx, 7, 'AI REVIEW', weekly.title || '本周总结')
    slide.addText(weekly.summary, {
      x: 0.7,
      y: 1.75,
      w: 11.4,
      h: 1.15,
      fontFace: BODY,
      fontSize: 14,
      color: INK,
      margin: 0,
      fit: 'shrink',
    })
    const bullets = weekly.sections.flatMap((section) =>
      section.items.map((item) => `${section.title}：${item}`),
    )
    slide.addText(
      bullets.slice(0, 7).map((text) => ({ text, options: { bullet: true } })),
      {
        x: 0.7,
        y: 3.05,
        w: 11.4,
        h: 3.2,
        fontFace: BODY,
        fontSize: 12,
        color: INK,
        margin: 0,
        valign: 'top',
        lineSpacingMultiple: 1.2,
        fit: 'shrink',
      },
    )
    slide.addNotes('内容来自 BENCH 中最近一次 AI 周报，可能包含模型生成的总结。')
  }

  // 08 / next
  {
    const slide = contentSlide(
      pptx,
      weekly ? 8 : 7,
      'NEXT / DISCUSSION',
      '下一步与讨论',
    )
    const nextTasks = openTasks.slice(0, 5)
    slide.addText('接下来', {
      x: 0.7,
      y: 1.72,
      w: 4.2,
      h: 0.3,
      fontFace: BODY,
      fontSize: 10,
      color: MUTED,
      charSpacing: 1.2,
      margin: 0,
    })
    if (nextTasks.length) {
      slide.addText(
        nextTasks.map((task) => ({
          text: `${task.title}${task.due ? `（${task.due}）` : ''}`,
          options: { bullet: true },
        })),
        {
          x: 0.7,
          y: 2.08,
          w: 6.3,
          h: 3.2,
          fontFace: BODY,
          fontSize: 14,
          color: INK,
          margin: 0,
          valign: 'top',
          lineSpacingMultiple: 1.25,
          fit: 'shrink',
        },
      )
    } else {
      slide.addText('还没有未完成任务。', {
        x: 0.7,
        y: 2.08,
        w: 6.0,
        h: 0.5,
        fontFace: BODY,
        fontSize: 14,
        color: MUTED,
        margin: 0,
      })
    }
    slide.addShape(pptx.ShapeType.rect, {
      x: 7.45,
      y: 1.72,
      w: 5.18,
      h: 4.4,
      fill: { color: 'E8ECE3' },
      line: { color: LINE, width: 0.8 },
    })
    slide.addText('需要讨论', {
      x: 7.8,
      y: 2.05,
      w: 4.45,
      h: 0.3,
      fontFace: BODY,
      fontSize: 10,
      color: MUTED,
      charSpacing: 1.2,
      margin: 0,
    })
    slide.addText(
      `下一阶段：${input.project.nextPhase}\n\n在此补充需要导师或同事判断的问题、实验设计分歧或下一步优先级。`,
      {
        x: 7.8,
        y: 2.46,
        w: 4.45,
        h: 3.4,
        fontFace: BODY,
        fontSize: 13,
        color: INK,
        margin: 0,
        valign: 'top',
        fit: 'shrink',
      },
    )
    slide.addNotes('生成日期：' + stampDate(now) + '。建议在正式汇报前补充真实数据与讨论问题。')
  }

  const fileName = `BENCH-组会草稿-${compactDate(now)}.pptx`
  await pptx.writeFile({ fileName, compression: true })
  return fileName
}
