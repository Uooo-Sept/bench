import { ArrowUpRight, PenLine } from 'lucide-react'
import { papers } from '../../data/demo'

export function LiteratureView() {
  return (
    <div className="view view--literature">
      <header className="view-head">
        <div>
          <p className="eyebrow">ZOTERO LIBRARY</p>
          <h1 className="view-title">文献</h1>
        </div>
        <div className="view-head__aside">
          <span className="big-count">{String(papers.length).padStart(2, '0')}</span>
          <span>最近入库</span>
        </div>
      </header>

      <section className="library" aria-label="Zotero 最近文献">
        <div className="library__head">
          <span>年份</span>
          <span>标题</span>
          <span>标签</span>
          <span>状态</span>
        </div>
        {papers.map((paper) => (
          <article className="paper-row" key={paper.id}>
            <span className="paper-row__year">{paper.year}</span>
            <div className="paper-row__title-wrap">
              <h2 className="paper-row__title">{paper.title}</h2>
              <p className="paper-row__meta">
                {paper.type} · {paper.meta}
              </p>
            </div>
            <span className="tag">{paper.tag}</span>
            <span className="read-state" data-status={paper.status}>{paper.status}</span>
          </article>
        ))}
      </section>

      <a className="manuscript-slot" href="#/manuscript">
        <span className="manuscript-slot__icon">
          <PenLine size={18} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <span className="manuscript-slot__body">
          <span className="eyebrow">NEXT PAPER</span>
          <span className="manuscript-slot__title">下一份手稿 · 位置已预留</span>
        </span>
        <span className="manuscript-slot__meta">Word</span>
        <ArrowUpRight size={18} strokeWidth={1.7} aria-hidden="true" />
      </a>
    </div>
  )
}
