---
title: "校验安装包"
description: "核对平台、版本和下载文件。"
project: "caelis-bot"
productVersion: "v0.33.0"
sourceRepo: "caelis-bot"
sourceRef: "8275c87986ec41cdedfa814ecef0dc4609d0963c"
sourcePath: "docs/release.md"
sidebar: {"order": 20}
---

从[正式发行页](https://github.com/caelis-labs/caelis-bot/releases/latest)下载同一版本的安装包和对应的 `.sha256` 文件。校验不符时停止安装，重新获取官方文件。

## macOS

在下载目录中，将下面的文件名换成实际的校验文件名，运行 `shasum -a 256 -c EXACT-FILENAME.dmg.sha256`。结果应为 `OK`。退出旧版应用，将新应用拖入“应用程序”，正常打开。

## Windows

在 PowerShell 中将 `PACKAGE` 换成实际路径，运行 `(Get-FileHash -Algorithm SHA256 -LiteralPath 'PACKAGE').Hash`，与校验文件的第一列逐字比对。Windows 程序尚未进行 Authenticode 签名。

## Linux 和 WSL

[官方安装工具](../../linux/)会检查签名索引、文件大小及校验和。安装完成后返回[首次使用指南](../../installation/)。
