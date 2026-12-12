---
title: "工具与自动化"
description: "扩展工作空间，并通过单次请求完成自动化任务。"
sidebar: {"order": 6}
project: "caelis"
sourceRepo: "caelis"
sourceRef: "e14680c55b19310a050a0710059e67434dcca425"
sourcePath: "README.md"
productVersion: "v0.94.0"
---

## 带上适合的工具

除了文件与命令工具，Caelis 也支持 MCP、技能和插件。按工作需要添加工具，在信任项目前先检查其配置。外部 ACP 智能体可能拥有不同的工具和权限。

## 执行单次请求

连接模型后，在项目目录中运行：

```sh
caelis -p "Summarize this repository."
caelis -p "Review the changes." -format json
caelis -p "Run the tests." -format jsonl
```

文本适合快速查看结果，JSON 用于单个结构化响应，JSONL 用于流式事件。这些命令可以使用工具，仍需遵循正常的权限与审批规则。请求运行测试不代表测试通过，请检查实际结果。

## 连接 ACP 客户端

```sh
caelis acp
```

在支持 ACP stdio 的客户端中配置此命令，进程启动方式与工作目录由客户端配置决定。

## 检查本地主机

运行 `caelis service status` 查看托管主机状态。通过 `/resume` 返回之前的会话，查看工具结果。
