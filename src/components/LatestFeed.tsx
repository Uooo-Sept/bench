import type { FeedItem, FeedSource } from '../data/demo'

type LatestFeedProps = {
  items: FeedItem[]
}

function sourceClass(source: FeedSource) {
  switch (source) {
    case 'GitHub':
      return 'source--github'
    case '数据':
      return 'source--data'
    case 'Zotero':
      return 'source--zotero'
    case 'AI':
      return 'source--ai'
  }
}

export function LatestFeed({ items }: LatestFeedProps) {
  return (
    <section className="latest-section" aria-labelledby="latest-heading">
      <header className="section-head">
        <div className="section-head__title">
          <h2 id="latest-heading">最新</h2>
          <span className="count">{String(items.length).padStart(2, '0')}</span>
        </div>
      </header>
      <div className="feed">
        {items.map((item) => (
          <article key={item.id} className="feed__item">
            <div className="feed__top">
              <span className={`feed__source ${sourceClass(item.source)}`}>
                <span className="feed__dot" aria-hidden="true" />
                {item.source}
              </span>
              <time className="feed__time">{item.time}</time>
            </div>
            <h3 className="feed__title">{item.title}</h3>
            <p className="feed__meta">{item.meta}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
