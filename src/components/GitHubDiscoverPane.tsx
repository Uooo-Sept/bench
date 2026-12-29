import { useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowUpRight, Info, RefreshCw, Star } from 'lucide-react'
import { useStoredState } from '../hooks/useStoredState'
import type { GitHubDiscoveryState } from '../hooks/useGitHubDiscovery'
import {
  DISCOVERY_CATEGORIES,
  RECOMMENDATIONS_PER_CATEGORY,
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
  const [showGuide, setShowGuide] = useState(false)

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
            id="github-guide-toggle"
            className="text-button"
            type="button"
            onClick={() => setShowGuide((current) => !current)}
            aria-expanded={showGuide}
            aria-controls="github-guide"
          >
            <Info size={13} strokeWidth={1.7} aria-hidden="true" />
            说明
          </button>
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
          GitHub Search · 每类每天 {RECOMMENDATIONS_PER_CATEGORY} 个 · 按 stars 降序
          {updated ? ` · 更新于 ${updated}` : ''}
        </span>
      </div>

      {showGuide ? (
        <aside className="discover-guide" id="github-guide" aria-label="GitHub 推荐说明">
          <p className="discover-guide__eyebrow">ABOUT / RECOMMENDATIONS</p>
          <p className="discover-guide__title">这个列表是什么</p>
          <p>
            GitHub Search 的公开仓库，按 stars 降序；每个类别每天保留前{' '}
            {RECOMMENDATIONS_PER_CATEGORY} 个。每个自然日首次打开会重新抓取，手动刷新可提前更新。
          </p>
          <ul>
            {DISCOVERY_CATEGORIES.map((item) => (
              <li key={item.id}>
                <strong>{item.label}</strong>：{item.blurb}
              </li>
            ))}
          </ul>
          <p>
            stars 是热度，不等于项目质量；这是检索结果，不是人工审核。Bacillus licheniformis
            专用仓库较少，研究方向会用 enzyme-constrained、genome-scale metabolic model
            等关键词补足。
          </p>
          <a
            className="discover-guide__link"
            href="https://github.com/Uooo-Sept/bench/blob/main/docs/GITHUB_RECOMMENDATIONS.md"
            target="_blank"
            rel="noreferrer"
          >
            完整说明
            <ArrowUpRight size={12} strokeWidth={1.7} aria-hidden="true" />
          </a>
        </aside>
      ) : null}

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
