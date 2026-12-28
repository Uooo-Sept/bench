import type { CSSProperties } from 'react'
import { ArrowUpRight, RefreshCw, Star } from 'lucide-react'
import { useStoredState } from '../hooks/useStoredState'
import type { GitHubDiscoveryState } from '../hooks/useGitHubDiscovery'
import {
  DISCOVERY_CATEGORIES,
  formatStarCount,
  type DiscoveryCategory,
} from '../lib/githubDiscover'

type GitHubDiscoverPaneProps = {
  discovery: GitHubDiscoveryState
}

function updatedLabel(value: number | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

export function GitHubDiscoverPane({ discovery }: GitHubDiscoverPaneProps) {
  const [category, setCategory] = useStoredState<DiscoveryCategory>(
    'bench.github.category.v1',
    'workbench',
  )
  const [scale, setScale] = useStoredState<number>('bench.github.pickScale.v1', 100)

  const activeCategory =
    DISCOVERY_CATEGORIES.find((item) => item.id === category) ??
    DISCOVERY_CATEGORIES[0]
  const picks = discovery.data[activeCategory.id] ?? []
  const safeScale = Math.min(130, Math.max(80, Number(scale) || 100))
  const updated = updatedLabel(discovery.updatedAt)

  return (
    <section className="discover-pane" aria-label="GitHub 推荐项目">
      <div className="discover-toolbar">
        <div className="discover-categories" role="tablist" aria-label="推荐类别">
          {DISCOVERY_CATEGORIES.map((item) => (
            <button
              type="button"
              key={item.id}
              role="tab"
              aria-selected={item.id === activeCategory.id}
              className={`discover-category${item.id === activeCategory.id ? ' is-active' : ''}`}
              onClick={() => setCategory(item.id)}
            >
              {item.label}
              <span>{String(discovery.data[item.id]?.length ?? 0).padStart(2, '0')}</span>
            </button>
          ))}
        </div>

        <div className="discover-controls">
          <label className="pick-scale">
            <span>缩放</span>
            <input
              type="range"
              min={80}
              max={130}
              step={5}
              value={safeScale}
              onChange={(event) => setScale(Number(event.target.value))}
              aria-label="推荐列表缩放"
            />
            <output>{safeScale}%</output>
          </label>
          <button
            className="text-button"
            type="button"
            onClick={discovery.refresh}
            disabled={discovery.loading}
          >
            <RefreshCw
              size={13}
              strokeWidth={1.7}
              aria-hidden="true"
              className={discovery.loading ? 'spin' : undefined}
            />
            {discovery.loading ? '抓取中…' : '刷新'}
          </button>
        </div>
      </div>

      <div className="discover-source">
        <span>{activeCategory.blurb}</span>
        <span>
          GitHub Search · 按 stars 降序
          {updated ? ` · 更新于 ${updated}` : ''}
        </span>
      </div>

      {discovery.error ? (
        <p className="github-notice">
          推荐抓取失败：{discovery.error}
        </p>
      ) : null}

      {discovery.loading && !picks.length ? (
        <p className="github-empty">正在按 stars 检索 GitHub…</p>
      ) : null}

      {picks.length ? (
        <div
          className="repo-picks"
          style={{ '--pick-scale': safeScale / 100 } as CSSProperties}
        >
          {picks.map((repo) => (
            <a
              className="repo-pick"
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              key={repo.id}
            >
              <span className="repo-pick__stars" title={`${repo.stars.toLocaleString()} stars`}>
                <Star size={14} strokeWidth={1.8} fill="currentColor" aria-hidden="true" />
                <strong>{formatStarCount(repo.stars)}</strong>
                <small>stars</small>
              </span>
              <span className="repo-pick__body">
                <span className="repo-pick__name">{repo.fullName}</span>
                <span className="repo-pick__desc">{repo.description}</span>
                <span className="repo-pick__meta">
                  {[repo.language, repo.topics.slice(0, 3).join(' · ')]
                    .filter(Boolean)
                    .join(' / ') || 'GitHub repository'}
                </span>
              </span>
              <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
            </a>
          ))}
        </div>
      ) : null}

      {!discovery.loading && !discovery.error && !picks.length ? (
        <p className="github-empty">这一类暂时没有检索结果。</p>
      ) : null}
    </section>
  )
}
