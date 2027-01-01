# BENCH · 工作台设计研究

这一版改动先做了设计研究，而不是继续加功能。目标是把 BENCH 从“带侧边栏的页面”推向“可以长期工作的研究台”。

## 参考的工作台

| 项目 | 我看的部分 | 采用 / 不采用 |
| --- | --- | --- |
| [ai4s-research/open-science](https://github.com/ai4s-research/open-science) | session 列表、中间 artifact、右侧 notebook / 报告 | **采用**：三栏结构；中间是正在做的事，右边是可以随时改的记录；不采用它的代码内核和 AI 会话复杂度 |
| [siyuan-note/siyuan](https://github.com/siyuan-note/siyuan) | 左侧导航 + 文档标签 + 右侧 outline / backlinks / graph | **采用**：右侧上下文不是装饰；工作台要一直保留同一条研究线索；不采用多文档标签系统（本版数据模型还是一个 view 一次只显示一个） |
| [usememos/memos](https://github.com/usememos/memos) | 时间线笔记、左侧 calendar/tags、衬线 wordmark、暖纸感 | **采用**：笔记可以像研究手记而不是表单；不要把所有内容都装进 dashboard 卡片 |
| [AppFlowy-IO/AppFlowy](https://github.com/AppFlowy-IO/AppFlowy) | 文档 / board / AI workspace 的统一对象模型 | 参考了“数据对象而不是 app 页面”的组织方式；没有复制它的 board / AI 面板 |
| [toeverything/AFFiNE](https://github.com/toeverything/AFFiNE) | write / draw / plan 的融合，edgeless canvas | 作为下一阶段 canvas 方向的参考；本版不引入拖拽画布，避免为了炫技增加操作成本 |
| [gethomepage/homepage](https://github.com/gethomepage/homepage) · [Lissy93/dashy](https://github.com/Lissy93/dashy) · [migueravila/bento](https://github.com/migueravila/bento) | 卡片 / bento / 服务状态宫格 | **明确不采用**：这是被用户否掉的“卡片墙”方向，dashboard 再漂亮也不等于研究台 |

## 我学到的结构原则

1. **工作台需要始终可见的“工作记录”。** Open Science 把 notebook 固定在右边，SiYuan 把 outline / backlinks 固定在右边。因此 BENCH 新增右侧「笔记」栏，它在任何视图都保持可见，并且可收起。
2. **视觉重点不是大标题，而是当前正在做的事。** 视图标题仍然存在，但从 110px 的 UI 大字改成更克制的 Newsreader / 宋体显示字，让当前问题、当前笔记和任务成为主角色。
3. **工作台要有“材料差异”，而不是所有表面都一样。** 左侧导航改成墨色实心当前项，面板圆角收紧，右侧笔记用衬线正文和页边线，Haeckel 图谱放回背景里；玻璃仍然保留，但不再只有一种“圆角玻璃卡片”的观感。
4. **卡片的反面不是密排表格，而是连续的工作面。** 今天页仍然是任务 / 最新信号的连续列表，只是右侧加入真正的笔记工作面。

## 这版落地了什么

- 新增「笔记」右侧栏：自动保存，连接 GitHub 后写入私有仓库 `notebook.json`，不连接时保存在本机。可用于记录每天的问题、观察和下一步，不需要切到「手稿」或「实验簿」。
- 新增 `notebook.json` 同步；用 `updatedAt` 比较，跨电脑取较新的一份。
- 右侧栏可由顶栏按钮或栏头按钮收起，状态保存在本机。
- 字体加入 **Newsreader**（衬线显示字体），中文显示回退到宋体；界面仍用 Montserrat，数据仍用 JetBrains Mono。
- 当前导航项改成墨色实心块；面板圆角收紧；视图标题缩小并与研究问题形成层级。
- 小屏（≤1320px）自动收起笔记栏，保持原来双栏阅读宽度的可用性。

## 有意不做的

- 没有做卡片 / bento / 服务宫格。
- 没有把 Open Science 的代码内核、Agent 会话或 AFFiNE 的画布整套搬过来；那会把 BENCH 变成另一种产品。
- 没有把「笔记」做成多文档编辑器；先把它当作贴着工作台的实验手记，等实际使用反馈后再决定是否拆成独立文档系统。

## 下一批候选

- 打开过的视图标签（SiYuan 式 tab）
- 命令面板从“跳转”升级为“动作”
- 证据之间的 backlinks / 关系图
- 画布式研究草图（AFFiNE / tldraw 方向）
