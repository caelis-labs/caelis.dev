---
title: "Caelis Bot overview"
description: "Coordinate Caelis, Codex and Antigravity through one personal agent."
sidebar: {"order": 0}
editUrl: "https://github.com/caelis-labs/caelis.dev/edit/main/src/content/docs/docs/caelis-bot/index.md"
project: "caelis-bot"
sourceRepo: "caelis-bot"
sourceRef: "8275c87986ec41cdedfa814ecef0dc4609d0963c"
sourcePath: "docs/product.md"
productVersion: "v0.33.0"
---

Tell Caelis Bot what you want to accomplish. It breaks the work into tasks and delegates them to independent background agents called Workers. Keep talking to Bot while they run, check progress, add instructions or review a request for approval.

[Install Caelis Bot](./installation/) · [Configure runtimes and tasks](./conversation/)

## One code review on two machines

Say you use Caelis for the main conversation and have Codex installed locally. A second Bot on build-01 has access to Antigravity and has authorized your connection. Both machines have the same commit checked out.

> Have Codex check this change locally for breaks in the old API. Run the compatibility tests with Antigravity on build-01. Match each finding to the relevant test result.

- **The main conversation** keeps your goal and acceptance criteria. Bot delegates the work, checks both results and reports back to you.
- **Each Worker** uses its own session, workspace and tools. You can ask one Worker a follow-up question or stop just that task.
- **The execution machine** supplies the files, accounts and models. Work runs locally unless you explicitly choose an authorized remote machine.

You decide how to divide the work. Choose an available harness (agent runtime) and model independently for the main conversation and new tasks. Continuing a task keeps its original machine and runtime even if you change the defaults.

## Stay involved

You and Bot can edit Markdown notes in Notebook to keep track of project conventions and preferences. Each conversation runtime keeps its own history and shares the same Notebook. Pair Weixin or Telegram to send instructions and receive results on your phone.

## Choose a platform

- **macOS** supports Apple Silicon.
- **Windows** offers an x64 installer and portable ZIP for Windows 10 22H2 or later with Microsoft Edge WebView2. Windows packages are not Authenticode signed.
- **Linux / WSL** offers a headless service on amd64 and arm64 with a browser interface.

Caelis is bundled. Codex and Antigravity require their own installation and login on the machine running the work. Features depend on the runtime, platform and account. Model subscriptions are separate.

[Download for macOS](/download/caelis-bot/) · [SHA-256](/download/caelis-bot/?asset=checksum) · [Windows downloads](https://ohmybot.si/#download) · [Linux setup](./linux/) · [v0.33.0 release notes](https://github.com/caelis-labs/caelis-bot/releases/tag/v0.33.0)
