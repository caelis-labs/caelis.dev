---
title: "Caelis Bot 概览"
description: "Caelis Bot 统一编排多种 Harness Runtime，集中管理对话、任务和审批。"
sidebar: {"order": 0}
editUrl: "https://github.com/caelis-labs/caelis.dev/edit/main/src/content/docs/zh-cn/docs/caelis-bot/index.md"
project: "caelis-bot"
sourceRepo: "caelis-bot"
sourceRef: "8275c87986ec41cdedfa814ecef0dc4609d0963c"
sourcePath: "docs/product.md"
productVersion: "v0.33.0"
---

Caelis Bot 连接你选择的运行时，把对话和任务送到对应的执行环境，再把进度、问题和结果汇集到工作台。会话管理、模型调用、工具执行和权限控制由接入的运行时负责。

[安装与首次使用](./installation/) · [配置运行时与任务](./conversation/)

## 从日常对话到后台工作

你可以在对话里整理笔记、安排提醒，也可以把耗时的工作交给后台任务（Worker）。主对话和后台任务能分别选择运行时与模型。工作进行时，你可以继续聊天，或打开具体任务补充要求、回答问题和处理审批。

每个运行时保留自己的对话历史。你可以在共享的 Notebook 里编辑 Markdown 笔记，记录项目约定和偏好。配对微信或 Telegram 后，也能从手机跟进。

## 一次代码评审，两个执行环境

假设你的电脑和远程机器 build-01 上都有同一份代码，远端的 Caelis Bot 已批准来自本机的连接。你可以在主对话里提出这样的要求。

> 在本机检查这次改动有没有破坏旧版接口，在 build-01 上跑兼容性测试。把发现的问题和对应的测试结果放在一起。

- **主对话**中的运行时根据目标规划工作，收到两边的结果后汇总发现。
- **Caelis Bot** 将任务分派到指定机器，在工作台显示进度，并把你的答复和审批送回原任务。
- **后台 Worker** 在各自的会话和工作区中执行，使用所在机器的文件、工具和账号。你可以单独跟进或停止某项任务。

任务默认在本机运行。只有明确指定已授权的远程机器时，任务才会在那里执行。更改默认配置后，继续已有任务仍会使用原来的机器和运行时。

## 选择版本

- **macOS** 支持 Apple Silicon。
- **Windows** 提供 x64 安装程序和便携 ZIP，需要 Windows 10 22H2 或更新版本及 Microsoft Edge WebView2。当前安装包尚未进行 Authenticode 签名。
- **Linux / WSL** 提供 amd64 和 arm64 无桌面服务，通过浏览器使用。

可连接的运行时和模型以执行机器的「连接与模型」设置为准。实际功能取决于运行时、平台和账号。应用不包含模型服务订阅。

[下载 macOS 版](/download/caelis-bot/) · [SHA-256](/download/caelis-bot/?asset=checksum) · [Windows 下载](https://ohmybot.si/zh-cn/#download) · [Linux 安装](./linux/) · [v0.33.0 发布说明](https://github.com/caelis-labs/caelis-bot/releases/tag/v0.33.0)
