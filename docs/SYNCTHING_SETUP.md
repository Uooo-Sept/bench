# 用 Syncthing 同步发酵 CSV

BENCH 仓库只保存实验元数据（`experiments.json`）。原始 CSV 通常几十 MB，继续放在本地目录，用 Syncthing 在两台电脑之间同步；不经过 GitHub。

## 1. 两台电脑装 Syncthing

- Mac：`brew install --cask syncthing`，或从 <https://syncthing.net/downloads/> 下载。
- Windows：从 <https://syncthing.net/downloads/> 下载 Windows 安装包。

启动后打开管理页：

- Mac：`http://127.0.0.1:8384`
- Windows：`http://127.0.0.1:8384`

## 2. 建一个专门放 CSV 的目录

两台电脑各自建同一个用途的目录，例如：

- Mac：`~/BENCH/fermentation`
- Windows：`D:\BENCH\fermentation`

不需要放在 BENCH 项目目录里；它是独立的数据目录。建议按批号或日期分子目录：

```
fermentation/
  2026-12/
    F-2026-12-24_offline.csv
    F-2026-12-18_offline.csv
```

## 3. 在 Syncthing 里共享

1. 在 Mac 的 Syncthing 管理页添加文件夹，路径选 `~/BENCH/fermentation`，Folder ID 可以写 `bench-fermentation`。
2. 在 Windows 的 Syncthing 管理页找到这台设备，把 Folder ID 分享给 Mac 设备（或反过来）。
3. 另一台电脑接受共享时，把本地路径选到对应目录。
4. 在一台电脑放入一个 CSV，确认另一台电脑的目录里出现同名文件。

两台电脑上的路径可以不同，Syncthing 会同步文件内容。

## 4. 在 BENCH 里关联 CSV

打开 BENCH → 实验簿 → 记录实验 / 编辑：

- 点「选择 CSV」，选本机同步目录里的 CSV；
- BENCH 只读取文件名和大小，保存到 `experiments.json`；
- 原始 CSV 仍然留在 Syncthing 目录，不上传到 GitHub。

所以让另一台电脑看到同一个文件的正确做法是：

1. GitHub 同步 `experiments.json`（任务、实验元数据）；
2. Syncthing 同步 CSV 本体。

## 5. 建议

- 在 Syncthing 的文件夹设置里给 `bench-fermentation` 开启 File Versioning（例如 Staggered File Versioning），防止误删。
- 不要把 CSV 放进 BENCH 的 GitHub 仓库；`.gitignore` 挡不住已经提交的大文件。
- 如果两台电脑同时改同一个 CSV，Syncthing 会生成冲突文件；选对文件后再上传，不要直接覆盖。
- 手机只通过网页看实验元数据；CSV 本体留在两台电脑的同步目录里。
