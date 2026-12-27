import { project, stages } from '../../data/demo'

const evidence = [
  {
    label: '实验',
    title: 'F-2026-12-24 · 离线发酵数据',
    meta: 'μmax 拟合中 · CSV 42.6 MB',
    href: '#/experiments',
  },
  {
    label: 'GitHub',
    title: 'PR #18 · Add μmax fitting workflow',
    meta: '等待审阅 · 1 条评论',
    href: '#/github',
  },
  {
    label: '文献',
    title: '发酵过程生长速率拟合与参数估计',
    meta: 'Zotero · 待读',
    href: '#/literature',
  },
  {
    label: '手稿',
    title: '下一份论文 · 位置已预留',
    meta: 'Word · 尚未开始',
    href: '#/manuscript',
  },
]

export function ResearchView() {
  return (
    <div className="view view--research">
      <header className="view-head">
        <div>
          <p className="eyebrow">QUESTION → EVIDENCE</p>
          <h1 className="view-title">研究脊柱</h1>
        </div>
        <div className="view-head__aside">
          <span className="big-count">
            {String(project.phaseNumber).padStart(2, '0')}
            <span className="big-count__of"> / {String(project.phaseTotal).padStart(2, '0')}</span>
          </span>
          <span>阶段</span>
        </div>
      </header>

      <div className="research-layout">
        <section className="research-question">
          <p className="eyebrow">当前问题</p>
          <h2 className="research-question__text serif">{project.question}</h2>
          <dl className="research-meta">
            <div>
              <dt>模型</dt>
              <dd>ecModel v0.4</dd>
            </div>
            <div>
              <dt>当前阶段</dt>
              <dd>{project.phase}</dd>
            </div>
            <div>
              <dt>下一阶段</dt>
              <dd>{project.nextPhase}</dd>
            </div>
          </dl>
        </section>

        <section className="research-spine" aria-label="研究阶段">
          <p className="eyebrow">阶段</p>
          <ol className="research-stages">
            {stages.map((stage) => (
              <li key={stage.id} className={`research-stage is-${stage.state}`}>
                <span className="research-stage__node" aria-hidden="true" />
                <span className="research-stage__num">{String(stage.id).padStart(2, '0')}</span>
                <span className="research-stage__label">{stage.label}</span>
                <span className="research-stage__state">
                  {stage.state === 'done' ? '完成' : stage.state === 'current' ? '当前' : ''}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="evidence" aria-labelledby="evidence-heading">
        <header className="section-head">
          <div className="section-head__title">
            <h2 id="evidence-heading">证据与链接</h2>
            <span className="count">{String(evidence.length).padStart(2, '0')}</span>
          </div>
        </header>
        <div className="evidence-list">
          {evidence.map((item) => (
            <a className="evidence-item" href={item.href} key={item.title}>
              <span className="evidence-item__label">{item.label}</span>
              <span className="evidence-item__title">{item.title}</span>
              <span className="evidence-item__meta">{item.meta}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
