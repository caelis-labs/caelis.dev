---
title: "Caelis 概览"
description: "面向终端、ACP 客户端和 Go 应用的开源智能体运行内核。"
sidebar: {"order": 0}
editUrl: "https://github.com/caelis-labs/caelis.dev/edit/main/src/content/docs/zh-cn/docs/caelis/index.md"
project: "caelis"
sourceRepo: "caelis"
sourceRef: "e14680c55b19310a050a0710059e67434dcca425"
sourcePath: "README.md"
productVersion: "v0.94.0"
---

Caelis 是开源的智能体运行内核（Agent Harness Core）。终端界面、单次命令和 ACP 服务共用同一套工具、审批与会话管理能力。开发者还可以通过 [Go Agent SDK](https://github.com/caelis-labs/caelis/tree/v0.94.0/agent-sdk) 嵌入运行时，接入自己的工具、策略与存储。

使用托管或远程 Host 时，关掉终端后，已接收的任务仍可继续。重新连接到同一台 Host 和同一个数据目录，即可[恢复会话](./sessions/)。嵌入模式的 Host 随所属进程退出。

## 三步开始

1. [安装 Caelis](./installation/)。
2. [连接模型或智能体](./connections/)。
3. 打开一个代码仓库，提出具体的目标。

```text
梳理这个仓库，并说明如何运行测试。
```

启动目录就是工作区。会话保存在本机，可以使用 `/resume` 返回之前的对话。

## 组建协作团队

通过 `/team` 配置参与者角色。你可以跟进某个参与者的进展、发送文字或图片，并从主对话协调工作。参阅[参与者协作](./participants/)。

本地存储、命令执行与模型推理是不同的环节：模型请求会发送到所选择的 Provider 或外部智能体。扩大工具权限前，请先了解[审批与沙箱](./safety/)。

## 扩展工作空间

通过 MCP、技能和插件接入工具，项目级 MCP 配置需要工作空间信任。

Caelis 也可以执行单次请求，或作为 ACP 服务供客户端使用。第一组示例见[工具与自动化](./workflows/)。
