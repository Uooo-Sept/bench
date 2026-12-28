# 连接 Zotero 文献库

BENCH 通过 Zotero 官方 Web API 读取你最近入库的顶层文献（默认 25 条），只读，不修改 Zotero，也不下载 PDF。

## 1. 先确认 Zotero 已同步

Zotero 网页 API 读取的是 zotero.org 上的云端库。需要：

- Zotero 桌面端已登录你的账号并开启 **Sync**；
- 至少同步过一次；
- 文件附件不用同步，BENCH 只读条目元数据。

## 2. 拿到 User ID 和 API Key

打开 <https://www.zotero.org/settings/keys>：

1. 页面上会显示你的 **User ID**（一串数字）。
2. 点 **Create new private key**（新建私有密钥）。
3. 名称可以写 `bench-workbench`。
4. 权限只需勾选 **Allow library access**，并选择 **Read only**。
5. 保存后复制 API Key（24 位左右的字符串）。

## 3. 在 BENCH 里连接

打开 BENCH → 右上角齿轮 → 切到 **Zotero** 标签 → 填：

- Zotero 用户 ID
- API Key

点「保存并连接」。

连接后：

- 文献页会显示 Zotero 最近入库的 25 条顶层条目；
- 只有 Article / Book / Thesis 等条目会显示，附件和 standalone note 会被过滤；
- 左下角状态会变成 `Zotero · 文献已同步`；如果同时连接了 GitHub，则显示 `数据源 · 已连接`；
- API Key 只保存在这个浏览器的本地存储里。

## 4. 阅读状态怎么来的

BENCH 会从 Zotero 条目的标签推断阅读状态：

- 标签「在读」或 `reading` → 在读
- 标签「已读」或 `read` → 已读
- 标签「待读」、`to read` 或 `unread` → 待读
- 没有这些标签 → 未标记

其他非状态的第一个标签会显示为条目的主题标签。你可以直接沿用 Zotero 里已有的标签习惯。

## 5. 常见问题：提示 API Key 无效

先确认三件事：

1. **User ID 是纯数字**：在 <https://www.zotero.org/settings/keys> 页面顶部复制；不是用户名、邮箱或 group ID。
2. **Key 有 Read 权限**：新建 private key 时，勾选 `Allow library access`，并选择 `Read`；保存。
3. **复制完整 API Key**：创建成功时页面只显示一次那串完整 key。不要复制列表里的 `Key ID`，那是另一串短标识。如果当时没复制完整 key，直接新建一个。

另外，桌面端必须先登录 Zotero 并同步一次；否则 API 能连上，但库里没有你的条目。

## 6. 取消连接

在连接面板的 Zotero 标签里点「断开」。Zotero 里的数据不受影响。

> 这是只读集成；BENCH 不会修改你的 Zotero 库。需要写入 Zotero 时才会需要额外权限，当前不需要。
