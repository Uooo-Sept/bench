import { ArrowUpRight, ExternalLink, PenLine } from 'lucide-react'
import type { PaperItem } from '../../data/demo'

type LiteratureViewProps = {
  items: PaperItem[]
  loading?: boolean
  error?: string | null
}

function paperLink(paper: PaperItem) {
  const doi = paper.doi?.trim()
  if (doi) return /^https?:\/\//i.test(doi) ? doi : `https://doi.org/${doi}`
  const url = paper.url?.trim()
  if (url && /^https?:\/\//i.test(url)) return url
  return null
}

export function LiteratureView({ items, loading, error }: LiteratureViewProps) {
  return (
    <div className="view view--literature">
      <header className="view-head">
        <div>
          <p className="eyebrow">ZOTERO LIBRARY</p>
          <h1 className="view-title">文献</h1>
        </div>
        <div className="view-head__aside">
          <span className="big-count">{String(items.length).padStart(2, '0')}</span>
          <span>{loading ? '读取中…' : '最近入库'}</span>
        </div>
      </header>

      {error ? <p className="github-notice">Zotero 读取失败：{error}</p> : null}

      <section className="library" aria-label="Zotero 最近文献">
        <div className="library__head">
          <span>年份</span>
          <span>标题</span>
          <span>标签</span>
          <span>状态</span>
        </div>
        {items.length ? (
          items.map((paper) => {
            const href = paperLink(paper)
            return (
              <article className="paper-row" key={paper.id}>
                <span className="paper-row__year">{paper.year}</span>
                <div className="paper-row__title-wrap">
                  {href ? (
                    <h2 className="paper-row__title">
                      <a
                        className="paper-row__link"
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {paper.title}
                        <ExternalLink size={13} strokeWidth={1.7} aria-hidden="true" />
                      </a>
                    </h2>
                  ) : (
                    <h2 className="paper-row__title">{paper.title}</h2>
                  )}
                  <p className="paper-row__meta">
                    {[paper.journal, paper.meta].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <span className="tag">{paper.tag}</span>
                <span className="read-state" data-status={paper.status}>
                  {paper.status}
                </span>
              </article>
            )
          })
        ) : (
          <p className="library-empty">还没有文献。先在 Zotero 里添加条目，再同步过来。</p>
        )}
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
