import type { CommitItem, GitHubItem } from '../../data/demo'

type GitHubViewProps = {
  items: GitHubItem[]
  commits: CommitItem[]
  repoName: string
  live: boolean
  loading?: boolean
  error?: string | null
}

export function GitHubView({ items, commits, repoName, live, loading, error }: GitHubViewProps) {
  const pulls = items.filter((item) => item.kind === 'PR')
  const issues = items.filter((item) => item.kind === 'Issue')

  return (
    <div className="view view--github">
      <header className="view-head">
        <div>
          <p className="eyebrow">VERSION / DISCUSSIONS</p>
          <h1 className="view-title">GitHub</h1>
        </div>
        <div className="view-head__aside view-head__aside--repo">
          <span className="repo-name">{repoName}</span>
          <span>
            {live ? 'live' : 'demo'} · {commits.length + items.length} 条动态
            {loading ? ' · syncing' : ''}
          </span>
        </div>
      </header>

      {error ? <p className="github-notice">{error}</p> : null}

      <div className="github-layout">
        <section className="github-column" aria-labelledby="pr-heading">
          <header className="section-head">
            <div className="section-head__title">
              <h2 id="pr-heading">Pull requests</h2>
              <span className="count">{String(pulls.length).padStart(2, '0')}</span>
            </div>
          </header>
          <div className="github-list">
            {pulls.length ? (
              pulls.map((item) => (
                <article className="github-row" key={item.id}>
                  <span className="github-row__number">#{item.number}</span>
                  <div className="github-row__body">
                    <h3>{item.title}</h3>
                    <p>
                      {item.meta} · {item.time}
                    </p>
                  </div>
                  <span className={`gh-state gh-state--${item.status}`}>
                    {item.status === 'open'
                      ? '待审阅'
                      : item.status === 'merged'
                        ? '已合并'
                        : '已关闭'}
                  </span>
                </article>
              ))
            ) : (
              <p className="github-empty">还没有 Pull requests。</p>
            )}
          </div>
        </section>

        <section className="github-column" aria-labelledby="issue-heading">
          <header className="section-head">
            <div className="section-head__title">
              <h2 id="issue-heading">Issues</h2>
              <span className="count">{String(issues.length).padStart(2, '0')}</span>
            </div>
          </header>
          <div className="github-list">
            {issues.length ? (
              issues.map((item) => (
                <article className="github-row" key={item.id}>
                  <span className="github-row__number">#{item.number}</span>
                  <div className="github-row__body">
                    <h3>{item.title}</h3>
                    <p>
                      {item.meta} · {item.time}
                    </p>
                  </div>
                  <span className={`gh-state gh-state--${item.status}`}>
                    {item.status === 'open' ? '打开' : '已关闭'}
                  </span>
                </article>
              ))
            ) : (
              <p className="github-empty">还没有 Issues。</p>
            )}
          </div>
        </section>
      </div>

      <section className="commit-section" aria-labelledby="commits-heading">
        <header className="section-head">
          <div className="section-head__title">
            <h2 id="commits-heading">最近提交</h2>
            <span className="count">{String(commits.length).padStart(2, '0')}</span>
          </div>
          <span className="mono-chip">main</span>
        </header>
        <div className="commit-list">
          {commits.length ? (
            commits.map((commit) => (
              <div className="commit-row" key={commit.hash}>
                <span className="commit-row__hash">{commit.hash}</span>
                <span className="commit-row__message">{commit.message}</span>
                <span className="commit-row__time">{commit.time}</span>
                <span className="commit-row__files">{commit.files || '—'}</span>
              </div>
            ))
          ) : (
            <p className="github-empty">还没有提交。</p>
          )}
        </div>
      </section>
    </div>
  )
}
