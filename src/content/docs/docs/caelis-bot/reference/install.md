---
title: "Verify your download"
description: "Match the platform, release and package before installation."
project: "caelis-bot"
productVersion: "v0.33.0"
sourceRepo: "caelis-bot"
sourceRef: "8275c87986ec41cdedfa814ecef0dc4609d0963c"
sourcePath: "docs/release.md"
sidebar: {"order": 20}
---

Get the package and its matching `.sha256` file from the [same release](https://github.com/caelis-labs/caelis-bot/releases/latest). Stop on a mismatch and obtain a fresh official download.

## macOS

In the download directory, substitute the checksum filename in `shasum -a 256 -c EXACT-FILENAME.dmg.sha256`. Look for `OK`. Quit any old copy, drag the app to Applications and launch it normally.

## Windows

In PowerShell, replace `PACKAGE` with the downloaded path in `(Get-FileHash -Algorithm SHA256 -LiteralPath 'PACKAGE').Hash`. Compare the result with the first field of the checksum file. Windows packages are unsigned.

## Linux and WSL

The [managed installer](../../linux/) checks the signed index, file sizes and hashes. Continue to [first launch](../../installation/) after setup.
