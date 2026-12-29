# GitHub 每日推荐说明

GitHub 页的「发现」不是在展示你 star 过的仓库，也不是按你本机的阅读历史做个性化推荐。它是一个每日刷新的公开仓库检索榜：按 stars 排序，**每个类别只保留 5 个项目**。

## 在哪里

- 顶栏进入 **GitHub → 发现**。
- 在「工作台 / 研究方向 / 研究效率」间切换类别。
- 每个类别只展示 stars 最多的 5 个项目。
- 「说明」按钮会展开一段简版说明；本文件是完整版。

## 数量与更新

- 每个类别 **5 个**，当前共有 3 个类别；完整浏览最多 15 个，但每屏只显示一个类别的 5 个。
- 结果按 GitHub 的 stars 从多到少排列。
- 每个自然日第一次打开时会重新抓取；手动点「刷新」可以提前更新。
- 结果保存在当前浏览器的 `localStorage`，不写入私有 `bench-data` 仓库。
- stars 是项目热度，不是质量评分；也没有人工审核。

## 当前三类与检索词

### 工作台

用于找能反过来改 BENCH 本身的项目，例如知识管理、笔记、个人仪表盘。

```text
topic:personal-dashboard
topic:knowledge-management
topic:note-taking
```

### 研究方向

用于找你的研究方向相关工具：Bacillus licheniformis、enzyme-constrained model、基因组尺度代谢模型。

```text
"Bacillus licheniformis" OR "enzyme-constrained" OR "genome-scale metabolic model"
```

Bacillus licheniformis 的专用仓库普遍 stars 较低，所以为了凑到有用的「star 最多」结果，这里会混入更通用的 GEM / ecModel 工具，例如 metaGEM、CarveMe、DLKcat、Human-GEM、memote 一类项目。

### 研究效率

用于找文献管理、Zotero 插件和科研效率工具。

```text
topic:zotero
topic:research-tool
```

## 为什么结果看起来会有点杂

- GitHub Search 是关键词 / topic 检索，不是语义推荐；stars 高的项目不一定适合你。
- 类别是我按你的研究场景选的检索范围，不是 GitHub 官方分类。
- stars 会随时间变化；每日第一次打开时刷新，手动刷新时可以立即重抓。
- 研究方向的专用项目数量很少，所以需要把检索词放宽到 ecModel / GEM。

## 怎么改

可以直接告诉 BENCH 助手：

- 把某个类别换成什么关键词；
- 增加或删除类别；
- 把「每类 5 个」改成另一个数量；
- 把三类合并为一个总数 5 个的每日榜单。

当前每类 5 个是代码中的 `RECOMMENDATIONS_PER_CATEGORY`，检索词在 `src/lib/githubDiscover.ts` 的 `DISCOVERY_CATEGORIES`。
