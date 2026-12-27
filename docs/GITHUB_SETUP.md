# 连接 GitHub（不用学 Git 命令）

> 本工作台当前实例已建好：公开应用仓库 <https://github.com/Uooo-Sept/bench>，私有数据仓库 <https://github.com/Uooo-Sept/bench-data>，在线地址 <https://uooo-sept.github.io/bench/>。下面的步骤保留给重建或第二台机器参考。

BENCH 用 GitHub 做这些事：

1. 把任务和实验记录写进一个**私有数据仓库**的 `tasks.json`、`experiments.json`。
2. 把研究进度写进同一个仓库的 `research.json`。
3. 把 AI 生成结果写入同一个仓库的 `insights.json`。
4. 从**代码仓库**读取 Issues、Pull requests、最近提交。
5. 给 GitHub Pages 提供同一份应用壳。

你只在网页里点授权、粘贴一次 token；不需要输入任何 Git 命令。

## 1. 新建私有数据仓库

打开 <https://github.com/new>：

- Repository name：`bench-data`
- Visibility：**Private**
- 勾选 **Add a README file**，这样默认分支 `main` 一开始就存在
- Create repository

数据仓库必须是 Private；BENCH 会拒绝公开的数据仓库。

## 2. 准备代码仓库

Issues / PR 所在的仓库不用新建。你已经有研究代码仓库的话，填它就行；如果没有，可以先留空——这时 GitHub 页会读取数据仓库自己的 Issues / PR。

## 3. 创建 fine-grained token

打开 <https://github.com/settings/personal-access-tokens/new>：

- Token name：`bench-workbench`
- Resource owner：你的账号
- Expiration：90 天（到期后在这里续一个）
- Repository access：**Only select repositories**，选中：
  - `bench-data`（数据仓库）
  - 你的代码仓库（若有）
- Repository permissions：
  - **Contents**: Read and write
  - **Issues**: Read-only
  - **Pull requests**: Read-only
  - Metadata: Read-only（GitHub 会自动勾选）
- 点击 Generate token，复制那一串 `github_pat_…`

`bench-data` 需要 Contents 写权限。GitHub 页读取代码仓库的 Issues/PR 需要后两项只读权限。

## 4. 在 BENCH 里连接

打开 BENCH，点右上角的齿轮，确认在 **GitHub** 标签里：

- 私有数据仓库：`你的用户名/bench-data`
- 代码仓库：`你的用户名/你的代码仓库`（可留空）
- Fine-grained token：粘贴刚才的 token

点「保存并连接」。

首次连接的行为：

- 页面上的**示例任务**只做演示，不会写入数据仓库。
- 数据仓库里已经有 `tasks.json`：会把它和你在本机新增的真实任务按任务 ID、修改时间合并。
- 数据仓库还没有 `tasks.json`：只有出现真实任务时才创建，不会创建空文件。
- 连接时会写入初始 `research.json`；在「研究脊柱 → 编辑进度」保存后更新。
- 配置并生成 AI 摘要/周报后，会在同一仓库写入 `insights.json`。
- 新增实验记录后会在同一仓库写入 `experiments.json`；示例实验不会写入。CSV 本体不进入仓库，由 Syncthing 单独同步。
- 以上文件使用同一个 Contents 读写权限。

连接后左下角状态会显示 `GitHub · 任务已同步`。之后勾选/新增真实任务会自动写回 `tasks.json`。

> Token 只保存在当前浏览器的本地存储里，不会发到 BENCH 以外的服务。不要把它发在聊天、截图或 issue 里。

## 5. 第二台电脑

在第二台电脑打开同一个 BENCH 入口（本地运行或 GitHub Pages）：

- 点齿轮，填同一个 `bench-data` 和数据仓库 token。
- 首次连接已有数据的仓库会把仓库任务与你本机新增的真实任务按任务 ID、修改时间合并；示例任务不写入。
- 打开、刷新或切回页面时会从仓库拉取最新 `tasks.json`、`experiments.json` 和 `research.json`。
- Zotero 与 AI 分别在连接面板的独立标签设置，见 [ZOTERO_SETUP.md](ZOTERO_SETUP.md) 和 [AI_SETUP.md](AI_SETUP.md)。

## 6. 部署到 GitHub Pages

应用仓库建议公开（它只包含界面，不包含实验数据），数据仓库继续保持私有。

1. 新建一个 public 仓库，例如 `bench`，把本目录的代码推上去。
2. 仓库 Settings → Pages → Build and deployment → Source：**GitHub Actions**。
3. 推送后，`.github/workflows/pages.yml` 会自动构建并部署。
4. 页面地址形如 `https://<用户名>.github.io/bench/`。把这个地址打开一次，手机就可以加入主屏幕使用。

本实例已经通过 SSH 推送并开启 Pages；修改代码后会由 `.github/workflows/pages.yml` 自动重新部署。

## 7. 后续还需要你处理的部分

- Zotero：按 [ZOTERO_SETUP.md](ZOTERO_SETUP.md) 填只读 API key。
- AI：按 [AI_SETUP.md](AI_SETUP.md) 填 DeepSeek API key 或其他兼容 Endpoint；当前为手动生成。
- 原始 CSV：按 [SYNCTHING_SETUP.md](SYNCTHING_SETUP.md) 在两台电脑间同步，不进 GitHub。
- GitHub Pages：当前实例已部署到 <https://uooo-sept.github.io/bench/>。
