# BENCH / 台面

> 一个面向单人研究者的液态玻璃工作台。  
> 当前为 **v0.2 可运行原型**，围绕「地衣芽孢杆菌 ecModel」项目定制。

![BENCH Today](docs/preview-today.png)

## 已可运行

- **今日**：当日任务、提醒、AI 摘要、最新动态、研究进度脊柱。
- **实验簿**：离线发酵运行列表、CSV 文件与 commit 关联、μmax 拟合图（示例数据）。
- **研究脊柱**：当前问题、六个阶段、证据与链接。
- **文献**：Zotero 最近入库的排版视图；预留「下一份手稿」入口。
- **手稿**：为以后用 Word 写的论文预留的位置。
- **GitHub**：Pull requests、Issues、最近提交的整合视图；连接后读真实仓库。
- **GitHub 连接**：顶栏齿轮里填私有数据仓库 + 可选代码仓库 + fine-grained token；任务会读写到私有仓库的 `tasks.json`，不需要 Git 命令。
- **周报**：AI 周报草稿版式。
- **交互**：任务勾选 / 新增、GitHub 同步、`⌘K` / `Ctrl K` 视图跳转、哈希路由、桌面与手机响应式。
- **移动端**：PWA manifest、图标、Service Worker 壳；手机可先按网页方式使用。
- **部署**：`vite build` 已通过；`.github/workflows/pages.yml` 可部署到 GitHub Pages。

![BENCH mobile](docs/preview-mobile.png)

其他页面预览：[实验](docs/preview-experiments.png) · [研究](docs/preview-research.png) · [文献](docs/preview-literature.png) · [手稿](docs/preview-manuscript.png) · [GitHub](docs/preview-github.png) · [周报](docs/preview-weekly.png) · [GitHub 连接面板](docs/preview-settings.png)

## 当前边界

这一版是**可运行的前端原型**，不是完成品。以下内容尚未接入真实数据：

- GitHub 连接已经可以工作，但需要你创建私有数据仓库并填入 Token；未连接时仍显示演示数据。连接后只有「任务」会写入仓库，实验、文献、周报等仍是演示内容。
- 代码仓库的 Issues / PR / commits 会在连接后读取真实数据；数据仓库必须是 Private。
- Zotero：未读取真实文献库。
- AI：摘要与周报为演示文本，尚未绑定模型。
- 原始 CSV：未上传；「实验簿」里的运行、文件与 μmax 曲线仍是示例。
- 双机同步：**真实任务**已可通过私有 GitHub 仓库同步；示例任务只留在本机。打开/刷新/切回页面会拉取仓库任务并按 ID 合并，另一台电脑的其他数据仍未同步。
- 发酵罐在线监测 / 数字孪生：仅出现在研究阶段里，尚未进入界面功能。
- 未连接时左下角显示 `本地原型 · DEMO`；连接后变为 `GitHub · 任务已同步` / `同步失败`。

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

- **材质**：使用 [nico-glass-kit](https://github.com/more-nico/nico-glass-kit)，与当前 DeepSeek Harness 的 Nico 液态玻璃主题同源的玻璃材质；真实折射、边缘色散、hover 弹性。
- **壁纸**：Ernst Haeckel《Discomedusae》(1904)，公有领域，来自 Wikimedia Commons。生物学图谱和菌株研究形成呼应。
- **避免卡片墙**：只有大块玻璃面板作为「空间」，内容用连续列表、表格、时间链和一条研究脊柱组织；没有 KPI 圆环、没有图标宫格。
- **界面少写说明**：以字段、编号、状态和动作说话。
- **个性化**：当前问题、μmax 拟合阶段、离线发酵数据、Zotero、Word 手稿、Issues/PR 全部按你的实际工作流命名。

## 现在已接上的 GitHub 部分

连接入口：右上角齿轮。连接成功后，左下角会变成 `GitHub · 任务已同步`，右上角齿轮带一个状态点。

![GitHub 连接面板](docs/preview-settings.png)

- 应用通过 GitHub API 直连，不经过自建服务器。
- 任务写在数据仓库的 `tasks.json`，按任务 ID 与 `updatedAt` 合并。
- Issues / PR / commits 从代码仓库读取。
- 示例任务只在本机显示，不会写入仓库；真实任务按任务 ID 与 `updatedAt` 合并。
- Token 只保存在当前浏览器；更详细的步骤见 [docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md)。

## 目标架构

```
GitHub Pages（公开的静态应用壳）
        │  GitHub API，细粒度 token 保存在浏览器本机
私有数据仓库（任务、实验记录、研究阶段、文献引用、报告）
        │  GitHub Actions，每周生成 AI 周报
原始 CSV（数十 MB/次）
        │  Syncthing 单独同步到两台电脑的本地目录
```

- 不租服务器，不买数据库；应用、私有仓库、Pages、Actions、Syncthing 都在免费额度内。
- 文本和代码走 GitHub；原始 CSV 不进 Git，避免触碰 GitHub 的文件大小和仓库建议上限。
- 你不需要手动学 Git：应用替你 commit / push。
- 如果干实验电脑不能装环境，可以改成浏览器直连 GitHub 的模式；如果完全离线，用数据包 + 哈希清单导入。

## 下一步

1. 建 public 应用仓库 + private `bench-data`，生成 fine-grained token，在齿轮里连接；将应用推到 GitHub Pages。
2. 把实验、文献、周报也接进数据仓库（目前只有任务已写入）。
3. 接入 Zotero Web API（或先接本地 Zotero 导出）。
4. 接入 AI，先做「每日摘要 + 周报草稿」；模型可选 DeepSeek / 本地 Ollama，费用自己控制。
5. 配置两台电脑的 Syncthing 数据目录。
6. 最后才是发酵罐在线接入与数字孪生。

## 目录

```
src/
  components/       界面组件与各视图
  data/demo.ts      演示数据（接真实数据后替换）
  hooks/            路由、时钟、持久化、GitHub 任务/活动同步
  lib/              GitHub API 客户端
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
- 字体：Montserrat（SIL OFL）、JetBrains Mono（SIL OFL），通过 Fontsource 打包。
- 其他代码为本项目新写。

完整第三方许可见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) 和 [`public/licenses/`](public/licenses/)。

> 演示模式下的实验、指标、文献标题、commit 与账号数据均为占位内容，正式使用前替换。
