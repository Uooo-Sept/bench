export function ManuscriptView() {
  return (
    <div className="view view--manuscript">
      <header className="view-head">
        <div>
          <p className="eyebrow">WORD · IN PROGRESS</p>
          <h1 className="view-title">手稿</h1>
        </div>
        <div className="view-head__aside">
          <span className="big-count">01</span>
          <span>预留位</span>
        </div>
      </header>

      <div className="manuscript-desk">
        <article className="manuscript-paper" aria-label="尚未开始的手稿">
          <div className="manuscript-paper__top">
            <span className="eyebrow">WORD</span>
            <span className="manuscript-paper__tag">占位</span>
          </div>
          <div className="manuscript-paper__number" aria-hidden="true">
            01
          </div>
          <h2 className="manuscript-paper__title serif">未命名手稿</h2>
          <div className="manuscript-paper__rule" />
          <div className="manuscript-paper__lines" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="manuscript-paper__foot">
            <span>Word</span>
            <span>尚未开始</span>
          </div>
        </article>

        <aside className="manuscript-aside">
          <p className="eyebrow">LATER</p>
          <p className="serif manuscript-aside__note">等结果足够清楚，<br />再把它写下来。</p>
        </aside>
      </div>
    </div>
  )
}
