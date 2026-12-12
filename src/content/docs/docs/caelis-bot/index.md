---
title: "Caelis Bot overview"
description: "Caelis Bot is an orchestration layer for multiple harness runtimes. It brings conversations, tasks and approvals into one workspace."
sidebar: {"order": 0}
editUrl: "https://github.com/caelis-labs/caelis.dev/edit/main/src/content/docs/docs/caelis-bot/index.md"
project: "caelis-bot"
sourceRepo: "caelis-bot"
sourceRef: "8275c87986ec41cdedfa814ecef0dc4609d0963c"
sourcePath: "docs/product.md"
productVersion: "v0.33.0"
---

Caelis Bot routes conversations and tasks to the runtimes you select and brings progress, questions and results back to your workspace. The connected runtimes manage sessions, call models, run tools and enforce permissions.

[Install Caelis Bot](./installation/) · [Configure runtimes and tasks](./conversation/)

## From everyday conversations to background work

Organize notes and set reminders in chat, or delegate longer jobs to background Workers. You can choose runtimes and models independently for the main conversation and for Workers. Keep chatting while work runs, or open a task to add instructions, answer questions or review an approval request.

Each conversation runtime keeps its own history. Record project conventions and preferences in the shared Markdown Notebook. Pair Weixin or Telegram to follow up from your phone.

## One code review on two machines

Suppose your computer and a remote machine called build-01 have the same commit checked out. The Caelis Bot installation on build-01 has authorized your connection. In the main conversation, you could ask for a review like this.

> Check this change locally for breaks in the old API. Run the compatibility tests on build-01. Match each finding to the relevant test result.

- **The runtime handling your conversation** plans the work and summarizes the findings when both results come back.
- **Caelis Bot** routes the tasks to the designated machines, displays progress and sends your answers and approval decisions back to the original tasks.
- **Background Workers** run in separate sessions and workspaces using their host machines’ files, tools and accounts. You can follow up on one task or stop it independently.

Work runs locally unless you explicitly select an authorized remote machine. Continuing a task keeps its original machine and runtime even if you change the defaults.

## Choose a platform

- **macOS** supports Apple Silicon.
- **Windows** offers an x64 installer and portable ZIP for Windows 10 22H2 or later with Microsoft Edge WebView2. Windows packages are not Authenticode signed.
- **Linux / WSL** offers a headless service on amd64 and arm64 with a browser interface.

Check Connections & Models on the execution machine for available runtimes and models. Features depend on the runtime, platform and account. Model subscriptions are separate.

[Download for macOS](/download/caelis-bot/) · [SHA-256](/download/caelis-bot/?asset=checksum) · [Windows downloads](https://ohmybot.si/#download) · [Linux setup](./linux/) · [v0.33.0 release notes](https://github.com/caelis-labs/caelis-bot/releases/tag/v0.33.0)
