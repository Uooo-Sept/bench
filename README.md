# BENCH / 台面

> 一个面向单人研究者的研究台。  
> 当前为 **v0.11 可运行原型**，围绕「地衣芽孢杆菌 ecModel」项目定制。
>
> 在线版：<https://uooo-sept.github.io/bench/>
> 源码：<https://github.com/Uooo-Sept/bench>
> 私有数据仓库：<https://github.com/Uooo-Sept/bench-data>

![BENCH Today](docs/preview-today.jpg)

## 已可运行

- **今日**：当日任务、提醒、可生成的 AI 摘要、最新动态、研究进度脊柱；最新动态在连接数据源后由真实数据生成。任务区可以「今晚列明天」，把第二天的清单加进同一份待办。
- **实验簿**：离线发酵运行记录；可新增 / 编辑运行、关联 CSV 文件名与大小、记录模型 / 阶段 / commit；连接 GitHub 后写入 `experiments.json`。μmax 曲线仍为示例。
- **研究脊柱**：当前问题、模型版本、当前阶段可编辑；选择阶段后自动重算「完成 / 当前 / 未开始」；连接 GitHub 后写入 `research.json`。证据链接在连接后取真实实验 / GitHub / Zotero 最新条目，未连接时用示例。
- **文献**：Zotero 最近入库的排版视图；连接后读取真实 Zotero 库（只读），有 DOI/URL 的条目标题可直接点击；未连接时为演示数据；预留「下一份手稿」入口。
- **组会**：上传 .pptx、解析幻灯片文字、记录标题 / 日期 / 版本 / 文件；原文件存当前浏览器 IndexedDB，元数据写入私有仓库 `presentations.json`；可调用 AI 生成改进反馈，也可根据工作台当前数据生成一份组会 PPTX 草稿。
- **手稿**：为以后用 Word 写的论文预留的位置。
- **笔记**：右侧固定的研究手记，可从顶栏或栏头收起；连接 GitHub 后写入私有仓库 `notebook.json`，未连接时保存在本机。它不是多文档 Markdown 编辑器，而是贴着工作台的实验手记。窄窗口和小屏会收起这一栏。
- **GitHub**：默认「发现」页按 stars 降序推荐三类项目（工作台 / 研究方向 / 研究效率），**每类每天 5 个**；每个自然日首次打开重新抓取，可切换类别、调节列表缩放、刷新或展开「说明」；完整逻辑见 [docs/GITHUB_RECOMMENDATIONS.md](docs/GITHUB_RECOMMENDATIONS.md)。切回「动态」可看 Pull requests、Issues 和最近提交。
- **设置**：顶栏齿轮 → GitHub / Zotero / AI / 提醒 / 主题五个标签。GitHub 填私有数据仓库、可选代码仓库、fine-grained token；任务读写到 `tasks.json`，实验记录读写到 `experiments.json`，研究进度读写到 `research.json`，组会记录读写到 `presentations.json`；笔记读写到 `notebook.json`；Zotero 填用户 ID 与只读 API Key，读取最近 25 条文献；AI 填 Endpoint / Model / API Key；提醒标签可开关、改 ntfy 主题、生成随机主题。都不需要 Git 命令。
- **周报**：AI 周报草稿；可按当前任务、GitHub 动态与 Zotero 文献生成，也可保存到同一私有仓库。
- **提醒**：每次保存待办或提醒设置，BENCH 的 GitHub Actions 会把接下来三个早晨 08:00 的 ntfy 定时推送排好；任务完成或修改会替换队列，没有未完成任务时不排。当前主题为随机长字符串。设置 → 提醒里可以开关、改主题、生成随机主题；今日页的「今晚列明天」用于前一夜加清单。设置文件为 `notifications.json`。
- **设计研究**：对比了 Open Science、SiYuan、Memos、AppFlowy 等；取舍和参考链接见 [docs/DESIGN_RESEARCH.md](docs/DESIGN_RESEARCH.md)。
- **交互**：任务勾选 / 新增、晚间明日计划、实验记录新增 / 编辑、研究进度编辑、组会记录 / PPT 反馈 / PPTX 草稿、GitHub 发现 / 动态、AI 摘要 / 周报生成、`⌘K` / `Ctrl K` 视图跳转、哈希路由、桌面与手机响应式；设置面板包含 GitHub / Zotero / AI / 提醒 / 主题；顶栏可收起左侧栏和右侧笔记。
- **移动端**：PWA manifest、图标、Service Worker 壳；手机可先按网页方式使用。
- **部署**：已通过 `.github/workflows/pages.yml` 上线到 GitHub Pages：<https://uooo-sept.github.io/bench/>。生产构建在 `/bench/` 子路径下验证通过，manifest 与 Service Worker 正常；离线重载可打开缓存壳。

![BENCH mobile](docs/preview-mobile.png)

其他页面预览：[实验](docs/preview-experiments.png) · [研究](docs/preview-research.jpg) · [文献](docs/preview-literature.png) · [组会 · 浅色](docs/preview-meetings-light.jpg) · [组会 · 深色](docs/preview-meetings-dark.jpg) · [主题实验台](docs/preview-theme-lab.jpg) · [手稿](docs/preview-manuscript.png) · [GitHub 发现](docs/preview-github-discover.jpg) · [GitHub 推荐说明](docs/preview-github-guide.jpg) · [GitHub 动态](docs/preview-github.png) · [侧栏收起](docs/preview-rail-collapsed.jpg) · [周报](docs/preview-weekly.png) · [连接面板](docs/preview-settings.png) · [Zotero 标签](docs/preview-settings-zotero.png) · [AI 标签](docs/preview-settings-ai.png) · [实验记录表单](docs/preview-experiment-editor.png) · [研究进度编辑器](docs/preview-research-editor.png) · [自动生成的组会草稿封面](docs/preview-deck-cover.png)

## 当前边界

这一版是**可运行的前端原型**，不是完成品。以下内容尚未全部接入真实数据：

- GitHub、Zotero、AI 连接已经可以工作，但需要你提供自己的仓库/Token、Zotero API Key 或模型 API Key；未连接时仍显示演示数据。
- GitHub 连接后任务、实验元数据、研究进度与 AI 结果会写入仓库；代码仓库的 Issues / PR / commits 会读取真实数据；数据仓库必须是 Private。
- Zotero 连接后只读取最近 25 条顶层文献的元数据；不下载 PDF，也不修改 Zotero。阅读状态由标签「待读 / 在读 / 已读」推断。
- AI：今日摘要与周报是**按需生成**，不是自动定时任务。未配置模型时显示示例；生成时会把任务、GitHub 动态、实验元数据、Zotero 元数据和当前研究阶段发给所填 Endpoint，不上传 PDF 或 CSV。有 GitHub 连接时结果写入 `insights.json`，否则只保存在本机浏览器。组会反馈与周报一样按需生成，会把当前工作台上下文和 PPT 幻灯片文字发给 Endpoint；只上传文字，不上传 PPTX。
- 原始 CSV：不进入 GitHub。实验簿支持记录 CSV 文件名 / 大小，并可选择本机文件；CSV 本体仍由 Syncthing 在两台电脑间同步，需按指南配置。μmax 曲线仍为示例数据。
- 组会文件：PPTX 原始二进制只保存在上传它的浏览器 IndexedDB 中；幻灯片文字、标题、日期、版本、反馈写入 `presentations.json`。换浏览器 / 手机看不到原文件，但能读到记录和反馈；跨设备原文件同步仍待办。
- 笔记：右侧栏是单一研究手记，不是多文档 Markdown 编辑器；连接 GitHub 后写入 `notebook.json`，否则保存在本机。窄窗口和小屏会自动收起。
- 提醒：ntfy workflow 位于私有仓库 `.github/workflows/remind.yml`；主题与开关在 `notifications.json`，界面在「设置 → 提醒」。它由 `tasks.json` / `notifications.json` 的 push 触发，把未来 3 个早晨 08:00 的推送预排到 ntfy（ntfy 服务端定时），任务变化会替换整个队列；因此不再依赖 GitHub Actions cron。当前提醒时间固定为 08:00 Asia/Shanghai。连续 3 天没有保存任务时，定时队列不会自动向后延。
- 双机同步：**真实任务**、**实验记录元数据**、**研究进度**、**组会元数据**与**研究笔记**已可通过私有 GitHub 仓库同步；示例任务与示例实验只留在本机。打开/刷新/切回页面会拉取仓库数据；任务与实验按 ID 合并，研究进度按更新时间取较新的一版。AI 结果写入 `insights.json` 并同步；Zotero 文献跟随 Zotero 账号；CSV 本体由 Syncthing 同步，需按指南配置。
- 最新动态与研究证据：没有任何真实数据源时显示示例；连接后显示真实最新条目，缺失的来源以占位条目代替，不再混入演示数据。
- GitHub Pages 与 `bench` 公开仓库、私有 `bench-data`、Zotero 与 AI 连接已实测；提醒 workflow 已发出成功的测试推送，ntfy 定时排期也已验证。
- 发酵罐在线监测 / 数字孪生：仅出现在研究阶段里，尚未进入界面功能。
- 左下角状态会聚合显示：`本地原型 · DEMO` → `GitHub · 任务已同步` / `Zotero · 文献已同步` / `数据源 · 已连接` / 失败状态。
- 文献影响因子、横向 / 纵向对比尚未加入；需要 JCR/IF 表后再做。
- 液态玻璃的真实 SVG 折射只在 Chromium 开启；Safari / Firefox 会降级成普通 blur。浅色 / 深色主题在 WebKit 下已检查，Chromium 的高折射效果比低阶渲染更明显。
- GitHub 发现页的数据来自 GitHub Search API，按 stars 降序，每个类别每天 5 个；每个自然日首次打开重新抓取，点刷新会绕过日缓存；未连接 Token 时受匿名搜索限流影响。推荐是检索结果，不是人工审核过的项目清单。完整说明见 [docs/GITHUB_RECOMMENDATIONS.md](docs/GITHUB_RECOMMENDATIONS.md)。

## 更新界面

如果 Safari 或已安装的 PWA 还在显示旧版，打开
<https://uooo-sept.github.io/bench/refresh.html>。它会清理应用缓存和 Service Worker，然后重新打开首页；本机的 GitHub / Zotero / AI 连接配置不会丢。

## 本地运行

```bash
cd bench
npm install
npm run dev
```

打开 `http://127.0.0.1:4173/`。

生产构建：

```bash
npm run build
npm run preview
```

## 设计

- **材质**：使用 [nico-glass-kit](https://github.com/more-nico/nico-glass-kit)，与当前 DeepSeek Harness 的 Nico 液态玻璃主题同源的玻璃材质；Chromium 下启用真实折射、边缘色散和 hover 弹性，Safari / Firefox 自动降级为普通 blur 玻璃。
- **工作台结构**：桌面端是「左侧索引 / 中间工作区 / 右侧研究笔记」三栏；右侧不是设置抽屉，而是随时可写、跨电脑同步的实验手记。参考了 Open Science 的 notebook 栏和 SiYuan 的上下文侧栏。
- **主题**：顶栏太阳 / 月亮按钮切换明暗，调色板按钮打开「主题实验台」。内置 5 套已调参数的主题家族，每套按浅色 / 深色命名：Aurora / Midnight、Haeckel / Deep Forest、Blueprint / Engine Room、Paper Lab / Ink、Ember / Afterglow。它们调节背景（渐变或蓝图网格）、Haeckel 纹理强度、墨色、强调色和表面高光；选择保存在当前浏览器。入口有两个：顶栏调色板按钮和「设置 → 主题」。
- **动效**：视图淡入、命令面板、按钮 hover 与玻璃弹性跟随；主题切换会即时更新场景、墨色和强调色。没有照搬通用看板 / 决策卡片 / 周日历，避免大众化卡片墙。
- **字体**：Newsreader（衬线显示，SIL OFL）负责标题与笔记正文；Montserrat 负责界面；JetBrains Mono 负责参数、编号和数据。中文回退到宋体。
- **壁纸**：Ernst Haeckel《Discomedusae》(1904)，公有领域，来自 Wikimedia Commons。作为主题纹理叠在 5 套底色上，生物学图谱和菌株研究形成呼应。
- **避免卡片墙**：左侧索引、中间工作区、右侧笔记是三块连续的空间；内容用连续列表、表格、时间链和一条研究脊柱组织；没有 KPI 圆环、没有图标宫格。
- **界面少写说明**：以字段、编号、状态和动作说话。
- **个性化**：当前问题、μmax 拟合阶段、离线发酵数据、Zotero、Word 手稿、Issues/PR 全部按你的实际工作流命名。

## 现在已接上的数据源与 AI

连接入口：右上角齿轮，里面有 **GitHub**、**Zotero**、**AI**、**提醒**、**主题** 五个标签。连接成功后右上角齿轮带一个状态点，左下角显示数据源状态；AI 结果在接入 GitHub 后写入 `insights.json`。

![连接面板](docs/preview-settings.png)

![AI 标签](docs/preview-settings-ai.png) · [实验记录表单](docs/preview-experiment-editor.png) · [研究进度编辑器](docs/preview-research-editor.png)

- 应用通过 GitHub API 直连，不经过自建服务器。
- 任务写在数据仓库的 `tasks.json`，实验运行元数据写在 `experiments.json`，研究进度写在 `research.json`，组会元数据与反馈写在 `presentations.json`。任务和实验按 ID 与 `updatedAt` 合并，研究进度按更新时间取较新版本。
- Issues / PR / commits 从代码仓库读取。
- 示例任务与示例实验只在本机显示，不会写入仓库；真实数据按 ID 与 `updatedAt` 合并。CSV 本体仍在 Syncthing 本地目录，不上传 GitHub。
- Token / API Key 只保存在当前浏览器；GitHub 步骤见 [docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md)，Zotero 步骤见 [docs/ZOTERO_SETUP.md](docs/ZOTERO_SETUP.md)。
- Zotero 连接后从官方 Web API 只读最近 25 条顶层条目；阅读状态可由标签「待读 / 在读 / 已读」推断。
- 实验 CSV 通过 Syncthing 在两台电脑之间同步；BENCH 只记录文件名和大小，详见 [docs/SYNCTHING_SETUP.md](docs/SYNCTHING_SETUP.md)。
- AI 默认使用 DeepSeek 的 OpenAI 兼容接口，也可填其他兼容 Endpoint；生成结果先存本机，连了 GitHub 后同步到 `insights.json`；配置步骤见 [docs/AI_SETUP.md](docs/AI_SETUP.md)。

## 目标架构

```
GitHub Pages（公开的静态应用壳）
        │  GitHub API，细粒度 token 保存在浏览器本机
私有数据仓库（tasks.json、experiments.json、research.json、presentations.json、insights.json、notifications.json）
        │  GitHub API，细粒度 token 保存在浏览器本机
Zotero Cloud ── Web API 只读 ──> 文献页
OpenAI-compatible AI API（DeepSeek / 本地模型）<── 按需生成摘要与周报
原始 CSV（数十 MB/次）
        │  Syncthing 单独同步到两台电脑的本地目录
```

- 不租服务器，不买数据库；应用、私有仓库、Pages、Actions、Syncthing 都在免费额度内。
- 文本和代码走 GitHub；原始 CSV 与 PPTX 不进 Git，避免触碰 GitHub 的文件大小和仓库建议上限。
- 你不需要手动学 Git：应用替你 commit / push。
- 如果干实验电脑不能装环境，可以改成浏览器直连 GitHub 的模式；如果完全离线，用数据包 + 哈希清单导入。

## 下一步

1. 建 public 应用仓库 + private `bench-data`，生成 fine-grained token，在连接面板的 GitHub 标签里连接；将应用推到 GitHub Pages。
2. 在连接面板的 Zotero 标签里填入用户 ID 与只读 API Key，验证真实文献读取。
3. 在连接面板的 AI 标签里填入 DeepSeek API Key（或本地兼容端点），生成一次摘要/周报并验证 `insights.json` 已写入。
4. 按 [docs/SYNCTHING_SETUP.md](docs/SYNCTHING_SETUP.md) 在两台电脑上配置 Syncthing CSV 目录。
5. 等以上接入并确认后，进入发酵罐在线接入与数字孪生；周报自动定时生成也可补上。
6. 下一步补：JCR/IF 导入与文献对比、组会文件跨设备同步。
7. GitHub 推荐查询目前是内置的三类；之后可以按你的反馈继续改关键词、加入全站搜索。
8. 主题目前有 5 套；想改某套的纹理、强调色或表面光感，直接告诉我参数方向，我会继续调。

## 目录

```
src/
  components/       界面组件与各视图
  data/demo.ts      演示数据（接真实数据后替换）
  hooks/            路由、时钟、持久化、GitHub / Zotero 读取、实验记录、研究进度、AI 结果
  lib/              GitHub、Zotero、AI API 客户端、研究数据派生
  assets/           Haeckel 壁纸
  styles.css        液态玻璃界面样式
  glass.ts          玻璃材质参数
public/             图标、manifest、service worker
.github/workflows/  GitHub Pages 部署
docs/               预览截图
```

## 许可与署名

- 玻璃材质：[nico-glass-kit](https://github.com/more-nico/nico-glass-kit)（MIT）
- 壁纸：Ernst Haeckel, *Discomedusae*, Kunstformen der Natur (1904)，公有领域；[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Haeckel_Discomedusae_8.jpg)
- 字体：Newsreader（SIL OFL）、Montserrat（SIL OFL）、JetBrains Mono（SIL OFL），通过 Fontsource 打包。
- 其他代码为本项目新写。

完整第三方许可见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) 和 [`public/licenses/`](public/licenses/)。

> 演示模式下的实验、指标、文献标题、commit 与账号数据均为占位内容，正式使用前替换。
