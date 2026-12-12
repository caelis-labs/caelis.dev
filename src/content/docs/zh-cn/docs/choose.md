---
title: "选择你的起点"
description: "四个独立项目，找到适合你的工具。"
sidebar: {"order": 1}
editUrl: "https://github.com/caelis-labs/caelis.dev/edit/main/src/content/docs/zh-cn/docs/choose.md"
---

| 你的目标 | 从这里开始 |
| --- | --- |
| 在终端运行智能体、提供 ACP 服务或嵌入 Go 运行时 | [Caelis](/zh-cn/docs/caelis/) |
| 跨运行时、跨机器管理对话和任务 | [Caelis Bot](/zh-cn/docs/caelis-bot/) |
| 用 Go 构建 ACP Agent 或 Client | [ACP Go SDK](/zh-cn/docs/acp-go-sdk/) |
| 让智能体通过 MCP 操作桌面应用 | [Desktop World](/zh-cn/docs/desktop-world/) |

## 如何一起使用

在 Caelis 中用 `/team` 给不同的智能体分配角色。想接入自己的智能体，可以用 ACP Go SDK 实现协议。需要读取桌面窗口或操作应用时，查看 Desktop World 的平台要求。

Caelis Bot 负责编排已连接的运行时。主对话和后台任务可以分别选择运行时，本机和远程任务在同一个工作台中管理。macOS 和 Windows 提供桌面应用，Linux 和 WSL 通过浏览器使用。

## 开始前

模型请求会发送给你选择的服务或外部智能体。请查看对应的安装指南，准备所需账号与权限。
