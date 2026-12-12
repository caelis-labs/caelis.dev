---
title: "Desktop World"
description: "让智能体通过 MCP 和配套技能操作本地桌面。"
project: "desktop-world"
productVersion: "v0.7.2"
sourceRepo: "desktop-world"
sourceRef: "72e00136751137a16b8d5c4bed1100edfe4f0740"
sourcePath: "README.md"
---

Desktop World（DTW）提供两个 MCP 工具。用 `apps` 发现应用，再用 `exec` 在指定应用中读取窗口、定位控件或截取局部画面。例如，修改文档后可以重新打开文件，确认内容已保存。

[安装与首次使用](./quickstart/) · [最新正式版](https://github.com/caelis-labs/desktop-world/releases/latest)

## 平台要求

- **macOS** 需要 Apple Silicon、macOS 14.2 或更新版本，并为启动智能体的应用授予辅助功能与屏幕录制权限。
- **Windows x64** 使用 UI Automation，输入通常需要前台窗口。
- **Linux x86_64 和 arm64** 需要 glibc 2.39 或更新版本，以及满足要求的本地原生 X11 会话。请先核对[平台支持范围](https://github.com/caelis-labs/desktop-world/blob/v0.7.2/docs/product-matrix.md)。

这是独立的桌面运行时。Caelis Bot 的 Linux 无桌面服务不提供电脑操控。

## 来源与许可

部分原生功能与脚本引擎代码改编自 [trycua/cua](https://github.com/trycua/cua)。DTW 使用自己的原生运行时，详见[第三方声明](https://github.com/caelis-labs/desktop-world/blob/v0.7.2/THIRD_PARTY_NOTICES.md)。
