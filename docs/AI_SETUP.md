# 配置 AI 摘要与周报

BENCH 的 AI 今日摘要和周报是**按需生成**的：点击按钮时，浏览器直接调用你配置的 OpenAI 兼容接口；没有自建服务器，也没有把 API Key 放进仓库。

## 1. 准备模型

默认配置是 DeepSeek：

- Endpoint：`https://api.deepseek.com/chat/completions`
- Model：`deepseek-chat`

在 <https://platform.deepseek.com/api_keys> 创建 API Key。费用由 DeepSeek 按实际调用量收取，BENCH 不代收。

也可以使用其他兼容端点，例如本地 Ollama 的 `/v1/chat/completions`。Endpoint 必须填完整的 chat completions URL。

> 浏览器直连要求 Endpoint 允许 CORS；DeepSeek 官方接口已验证可用。若某个兼容服务返回跨域错误，需要自行加代理或改用支持 CORS 的端点。
> 如果 BENCH 部署在 HTTPS 的 GitHub Pages 上，浏览器会阻止它请求 `http://localhost` 的本地模型；本地模型更适合在本地运行 BENCH 时使用。

## 2. 在 BENCH 里配置

打开 BENCH → 右上角齿轮 → **AI** 标签：

- 保持默认 Endpoint / Model，或换成自己的兼容端点；
- 填写 API Key（DeepSeek 必填；本地模型可留空）；
- 保存。

保存后不会立刻调用模型；也没有测试请求。第一次点击「生成」或用「重新生成」时才会真正发请求，并显示接口错误。

## 3. 生成

- **今日页**：「AI 摘要」右侧按钮。未连接时会显示「配置 AI」。
- **周报页**：「生成周报」/「重新生成周报」按钮。

未生成过时，页面展示的是演示版文本并标注「示例」；生成成功后替换为你的结果，示例标记消失。

今日摘要只在生成当天显示；跨天后会回到「示例 / 生成」状态，旧摘要不会冒充今天的摘要。周报保留最近生成的一版，直到你重新生成。

## 4. 发送了什么

生成时只发送与摘要有关的文本：

- 任务标题、状态、标签、截止；
- 实验运行的 ID、日期、状态、阶段、模型与 CSV 文件名；
- GitHub Issues / PR / 最近提交的标题；
- Zotero 文献的标题、年份、类型、作者、标签；
- 项目当前模型、当前阶段和问题；
- 当前日期 / 周次。

不会上传 PDF、CSV 原始内容或本地文件。生成仍属于把研究工作信息发给模型服务，请使用你信任的 Endpoint。

## 5. 结果保存在哪

- 先写入当前浏览器的 localStorage；
- 如果连接了 GitHub，会同时写入私有数据仓库的 `insights.json`；另一台电脑连上同一仓库后会读取；
- 没有 GitHub 连接时，生成结果只在本机。手机和另一台电脑看不到。

## 6. 自动生成

当前版本是**手动生成**。定时自动生成（例如 GitHub Actions 每周生成周报）还没有接入；需要先建立私有数据仓库并把 API Key 配成 Actions Secret，之后再实现。
