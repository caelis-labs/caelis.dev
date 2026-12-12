---
title: "快速开始"
description: "安装配套的运行时与技能，先试一次只读操作。"
project: "desktop-world"
productVersion: "v0.7.2"
sourceRepo: "desktop-world"
sourceRef: "72e00136751137a16b8d5c4bed1100edfe4f0740"
sourcePath: "docs/install.md"
---

## 选择安装方式

先核对[平台要求](../)。使用 Caelis、DSH、agy、OpenCode、Pi 或 Grok Build 时，请按[官方安装指南](https://github.com/caelis-labs/desktop-world/blob/main/install.md)准备正式版安装包，完成验证后确认安装。Caelis 用户可以查看[插件注册步骤](https://github.com/caelis-labs/desktop-world/blob/v0.7.2/docs/install-caelis.md)，再开启新会话。

其他支持 stdio MCP 和技能的宿主可以运行安装包中的 `dtw mcp`，并加载同一包的 `skills/dtw`。已通过插件安装时，无需重复注册服务器。

## 先观察，再操作

打开一份临时文档，向智能体提出请求。

> 请用 Desktop World 查看当前编辑器的窗口，告诉我文档标题和可见控件。不要点击或输入。

核对目标窗口后，尝试编辑一行文字，另存为新文件，再打开检查。输入可能占用前台焦点或鼠标。若操作结果不明确，先检查当前状态，避免重复输入。
