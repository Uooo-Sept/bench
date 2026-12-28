export type ViewKey =
  | 'today'
  | 'experiments'
  | 'research'
  | 'literature'
  | 'manuscript'
  | 'github'
  | 'weekly'
  | 'meetings'

export type TaskItem = {
  id: string
  title: string
  tag: string
  due: string
  done: boolean
  urgent?: boolean
  /** ISO timestamp used when merging edits from two computers. */
  updatedAt?: string
  /** Demo tasks are never written to a real data repository. */
  sample?: boolean
}

export type FeedSource = 'GitHub' | '数据' | 'Zotero' | 'AI'

export type FeedItem = {
  id: string
  source: FeedSource
  time: string
  title: string
  meta: string
}

export type StageState = 'done' | 'current' | 'next'

export type StageItem = {
  id: number
  label: string
  state: StageState
  detail?: string
}

export type ExperimentItem = {
  id: string
  date: string
  model: string
  status: string
  file: string
  size: string
  source: string
  stage: string
  commit: string
  /** ISO timestamp used when merging edits from two computers. */
  updatedAt?: string
  /** Demo runs are never written to a real data repository. */
  sample?: boolean
}

export type PresentationSlide = {
  number: number
  text: string
}

export type PresentationItem = {
  id: string
  title: string
  date: string
  version: string
  fileName: string
  fileSize: string
  slides: PresentationSlide[]
  feedback?: string
  feedbackAt?: string
  createdAt: string
  updatedAt: string
  /** Demo presentations are never written to a real data repository. */
  sample?: boolean
}

export type PaperItem = {
  id: string
  year: string
  type: string
  title: string
  meta: string
  tag: string
  status: '待读' | '在读' | '已读' | '未标记'
  doi?: string
  url?: string
  journal?: string
  issn?: string
}

export type GitHubItem = {
  id: string
  kind: 'PR' | 'Issue'
  number: number
  title: string
  status: 'open' | 'merged' | 'closed'
  time: string
  meta: string
}

export type CommitItem = {
  hash: string
  message: string
  time: string
  files: string
}

export const project = {
  name: '地衣芽孢杆菌 ecModel',
  shortName: 'ecModel',
  kicker: 'Bacillus licheniformis · enzyme-constrained model',
  phase: 'μmax 拟合',
  phaseNumber: 3,
  phaseTotal: 6,
  question: '哪组参数能让 μmax 拟合残差稳定在阈值内？',
  nextPhase: '参数一致性',
}

export const stages: StageItem[] = [
  { id: 1, label: '通路梳理', state: 'done' },
  { id: 2, label: 'ecModel 重建', state: 'done' },
  { id: 3, label: 'μmax 拟合', state: 'current', detail: '离线罐数据' },
  { id: 4, label: '参数一致性', state: 'next' },
  { id: 5, label: '罐上接入', state: 'next' },
  { id: 6, label: '数字孪生', state: 'next' },
]

export const demoDate = {
  day: '27',
  month: '12',
  weekday: '周日',
  monthEn: 'DEC',
  year: '2026',
}

export const initialTasks: TaskItem[] = [
  { id: 't-msx-1', title: '重跑 run-17 的 μmax 拟合', tag: 'μmax', due: '19:30', done: false, sample: true },
  { id: 't-check-2', title: '检查模型输入输出一致性', tag: 'ecModel', due: '今晚', done: false, sample: true },
  { id: 't-report-3', title: '给导师发本周进展', tag: '周报', due: '19:30', done: false, urgent: true, sample: true },
  { id: 't-read-4', title: '读 2 篇文献并做批注', tag: 'Zotero', due: '21:00', done: false, sample: true },
  { id: 't-data-5', title: '整理 F-2026-12-24 离线数据', tag: 'DATA', due: '09:00', done: true, sample: true },
]

export const feed: FeedItem[] = [
  {
    id: 'f-pr',
    source: 'GitHub',
    time: '12:04',
    title: 'PR #18 · 新增 μmax 拟合脚本',
    meta: '1 条评论 · 等待审阅',
  },
  {
    id: 'f-data',
    source: '数据',
    time: '10:22',
    title: 'F-2026-12-24 离线 CSV 已到达',
    meta: '42.6 MB · 两台电脑',
  },
  {
    id: 'f-zotero',
    source: 'Zotero',
    time: '昨天',
    title: '新增 3 条文献记录',
    meta: '2 条标记为待读',
  },
  {
    id: 'f-ai',
    source: 'AI',
    time: '08:00',
    title: '今日摘要与周报草稿已生成',
    meta: '等待确认',
  },
]

export const experiments: ExperimentItem[] = [
  {
    id: 'F-2026-12-24',
    date: '12.24',
    model: 'ecModel v0.4',
    status: 'μmax 拟合中',
    file: 'offline_fermentation.csv',
    size: '42.6 MB',
    source: '干实验电脑',
    stage: '拟合',
    commit: 'c7f3a2e',
    sample: true,
  },
  {
    id: 'F-2026-12-18',
    date: '12.18',
    model: 'ecModel v0.4',
    status: '已归档',
    file: 'offline_fermentation.csv',
    size: '38.1 MB',
    source: '干实验电脑',
    stage: '拟合',
    commit: '9a61dd0',
    sample: true,
  },
  {
    id: 'F-2026-12-11',
    date: '12.11',
    model: 'ecModel v0.3',
    status: '已归档',
    file: 'offline_fermentation.csv',
    size: '40.3 MB',
    source: '干实验电脑',
    stage: '整理',
    commit: '43b81f2',
    sample: true,
  },
]

export const papers: PaperItem[] = [
  {
    id: 'p-1',
    year: '2023',
    type: '研究论文',
    title: '地衣芽孢杆菌基因组尺度代谢模型',
    meta: 'Zotero · 通路与基因注释',
    tag: 'ecModel',
    status: '在读',
  },
  {
    id: 'p-2',
    year: '2021',
    type: '综述',
    title: '酶约束模型：从重建到应用',
    meta: 'Zotero · 酶约束与通量预测',
    tag: 'ecModel',
    status: '待读',
  },
  {
    id: 'p-3',
    year: '2022',
    type: '研究论文',
    title: '发酵过程生长速率拟合与参数估计',
    meta: 'Zotero · μmax 与离线数据',
    tag: 'μmax',
    status: '待读',
  },
  {
    id: 'p-4',
    year: '2020',
    type: '研究论文',
    title: '芽孢杆菌属比较代谢与鲁棒性',
    meta: 'Zotero · 比较基因组学',
    tag: '代谢',
    status: '已读',
  },
  {
    id: 'p-5',
    year: '2024',
    type: '研究论文',
    title: '酶约束通量平衡与生长耦合',
    meta: 'Zotero · 酶约束与生长',
    tag: 'ecModel',
    status: '待读',
  },
  {
    id: 'p-6',
    year: '2024',
    type: '综述',
    title: '发酵过程在线监测与数字孪生',
    meta: 'Zotero · 实时监测',
    tag: '数字孪生',
    status: '待读',
  },
]

export const githubItems: GitHubItem[] = [
  {
    id: 'gh-18',
    kind: 'PR',
    number: 18,
    title: 'Add μmax fitting workflow',
    status: 'open',
    time: '今天 12:04',
    meta: '1 条评论 · 涉及 4 个文件',
  },
  {
    id: 'gh-32',
    kind: 'Issue',
    number: 32,
    title: 'Check C-source uptake bounds',
    status: 'open',
    time: '昨天 17:40',
    meta: '待处理 · 模型边界',
  },
  {
    id: 'gh-16',
    kind: 'PR',
    number: 16,
    title: 'Export growth curves for parameter tuning',
    status: 'merged',
    time: '昨天 10:18',
    meta: '已合并',
  },
  {
    id: 'gh-29',
    kind: 'Issue',
    number: 29,
    title: 'Align model input tables',
    status: 'closed',
    time: '12.24',
    meta: '已关闭 · 输入输出一致性',
  },
]

export const commits: CommitItem[] = [
  {
    hash: 'c7f3a2e',
    message: 'Add μmax fitting workflow',
    time: '今天 12:04',
    files: '4 files',
  },
  {
    hash: '9a61dd0',
    message: 'Archive F-2026-12-18 run',
    time: '昨天 16:20',
    files: '2 files',
  },
  {
    hash: '43b81f2',
    message: 'Update model input bounds',
    time: '12.24 09:30',
    files: '6 files',
  },
  {
    hash: '1e2b7a4',
    message: 'Add enzyme constraint table',
    time: '12.22 14:05',
    files: '3 files',
  },
  {
    hash: '6b4c9d1',
    message: 'Add parameter scan notebook',
    time: '12.21 16:42',
    files: '5 files',
  },
  {
    hash: '2f8e6c0',
    message: 'Update weekly report template',
    time: '12.20 11:08',
    files: '2 files',
  },
]

export const weeklyReport = {
  week: '第 52 周',
  span: '12.21 — 12.27',
  generatedAt: '今天 18:00',
  title: '把拟合推进到可以验证的下一步',
  summary:
    '本周的主线是把离线发酵数据收进 ecModel 的拟合流程。现在需要先把 F-24 的 μmax 拟合复核完，再进入参数一致性检查；手稿和文献阅读继续保持少量、连续。',
  sections: [
    {
      title: '本周推进',
      items: [
        'F-2026-12-24 的离线 CSV 到达主电脑与干实验电脑。',
        '新建 run-17 的 μmax 拟合流程，已提交 PR #18。',
        '文献库新增 3 条记录，2 条标记为待读。',
      ],
    },
    {
      title: '证据与链接',
      items: [
        '实验 F-2026-12-24 → offline_fermentation.csv → GitHub PR #18。',
        '模型版本 ecModel v0.4；下一阶段是参数一致性。',
        '所有待办均可在“今日”里追踪，没有额外维护的清单。',
      ],
    },
    {
      title: '下周',
      items: [
        '完成 F-24 的 μmax 拟合复核，并保存一份可追溯结果。',
        '把参数扫描放进同一条实验记录，而不是另起一个目录。',
        '读 2 篇文献，补齐通路梳理里的待确认节点。',
      ],
    },
  ],
}

export const aiBrief =
  '今天先把 F-24 的 μmax 拟合复核完；周报草稿已根据本周任务与 GitHub 活动准备好。'

export const backgroundCredit =
  'Ernst Haeckel · Discomedusae · Kunstformen der Natur (1904) · Public domain'
