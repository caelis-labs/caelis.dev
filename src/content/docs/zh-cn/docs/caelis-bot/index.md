---
title: "Caelis Bot 概览"
description: "通过一个常驻个人智能体，统一调度 Caelis、Codex 和 Antigravity。"
sidebar: {"order": 0}
editUrl: "https://github.com/caelis-labs/caelis.dev/edit/main/src/content/docs/zh-cn/docs/caelis-bot/index.md"
project: "caelis-bot"
sourceRepo: "caelis-bot"
sourceRef: "8275c87986ec41cdedfa814ecef0dc4609d0963c"
sourcePath: "docs/product.md"
productVersion: "v0.33.0"
---

你和 Caelis Bot 讨论目标，它会把复杂工作拆成任务，交给独立的后台智能体（Worker）执行。你可以继续对话，也可以随时查看进度、补充要求或决定是否批准某项操作。

[安装与首次使用](./installation/) · [配置运行时与任务](./conversation/)

## 一次代码评审，两个执行环境

假设你用 Caelis 进行主对话，本机已连接 Codex。另一台机器 build-01 上的 Bot 已连接 Antigravity，并批准了来自本机的连接。两台机器都检出了同一个提交。

> 用本机的 Codex 检查这次改动有没有破坏旧版接口。让 build-01 上的 Antigravity 跑一遍兼容性测试。把发现的问题和对应的测试结果放在一起。

- **主对话**保留你的目标和验收要求。Bot 分派工作，核对两边的结果，再向你汇报。
- **后台 Worker** 各有独立的会话、工作区和工具。你可以针对其中一项任务追问，或只停止那一项。
- **执行机器**提供本地的文件、账号和模型。默认在本机工作，只有你指定已授权的远程机器时，任务才会在那里运行。

这些分工由你选择。主对话和新任务都可以按需选择可用的 Harness（智能体运行时）和模型。更改默认配置后，继续已有任务仍会用原来的机器和运行时。

## 持续跟进

你和 Bot 可以共同编辑 Notebook 里的 Markdown 笔记，保存项目约定与偏好。不同运行时的主对话各自保留历史，共用这本笔记。配对微信或 Telegram 后，也可以在手机上补充要求、接收结果。

## 选择版本

- **macOS** 支持 Apple Silicon。
- **Windows** 提供 x64 安装程序和便携 ZIP，需要 Windows 10 22H2 或更新版本及 Microsoft Edge WebView2。当前安装包尚未进行 Authenticode 签名。
- **Linux / WSL** 提供 amd64 和 arm64 无桌面服务，通过浏览器使用。

安装包内置 Caelis。Codex 和 Antigravity 需要在执行机器上单独安装和登录。可用功能取决于运行时、平台和账号，应用不包含模型服务订阅。

[下载 macOS 版](/download/caelis-bot/) · [SHA-256](/download/caelis-bot/?asset=checksum) · [Windows 下载](https://ohmybot.si/zh-cn/#download) · [Linux 安装](./linux/) · [v0.33.0 发布说明](https://github.com/caelis-labs/caelis-bot/releases/tag/v0.33.0)
