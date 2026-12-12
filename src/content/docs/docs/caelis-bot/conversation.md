---
title: "Conversations and task delegation"
description: "Choose runtimes and models for chat and background tasks, then follow work on local and remote machines."
sidebar: {"order": 2}
editUrl: "https://github.com/caelis-labs/caelis.dev/edit/main/src/content/docs/docs/caelis-bot/conversation.md"
project: "caelis-bot"
sourceRepo: "caelis-bot"
sourceRef: "8275c87986ec41cdedfa814ecef0dc4609d0963c"
sourcePath: "docs/product.md"
productVersion: "v0.33.0"
---

## Choose a harness for chat and for work

Open **Settings → Connections & Models**. A harness is the runtime that manages sessions, tools and permissions. The model handles reasoning and generates replies. Caelis is bundled. Codex and Antigravity use their own installations and accounts on the machine running the work.

- **Main conversation** settings determine which runtime and model talk to you and plan the work. Each runtime keeps its own conversation history and shares the same Notebook.
- **Background tasks** can follow the main conversation settings or use a separate default runtime and model. For a new task, you can also specify a model and reasoning effort from the options available on the target machine.

For example, you can plan a change with Caelis and have Codex implement it. If you then change the default for new work to Antigravity, Codex continues the original task. Each runtime has its own tools, approval flow and model options.

## Follow a task

Expand the task pane in chat to see each Worker’s progress. Send more instructions, answer a question, review an approval request or stop a task. Collapsing the pane or hiding the desktop character leaves accepted work running.

When you continue a task, Bot sends your instructions to the original Worker. Start a new task to change machines or runtimes.

## Choose a remote machine

Tasks run locally by default. To use another machine’s tools and files, first run Caelis Bot there with its own runtimes and accounts configured.

1. Request a connection from your local Bot and approve it on the other Bot. Each direction requires separate approval. SSH only provides a network connection.
2. Name the machine, working directory and goal in your request. Make sure the files are already there. Bot does not automatically sync workspaces or accounts.
3. Follow progress, answer questions and review approvals on the Bot that initiated the task. If the other machine goes offline, work stays on that machine.

[Read about Workers and remote execution](https://github.com/caelis-labs/caelis-bot/blob/v0.33.0/docs/architecture.md#workers-peers-and-files)

## Desktop and browser access

On desktop, click the character to open or hide chat. A task card beside the character opens the original task. The menu bar on macOS and system tray on Windows provide settings, visibility controls and Quit.

In Linux Headless/Web, use chat, files and settings in your browser. Closing the page does not stop accepted work. Files, model connections and accounts belong to the service machine. Desktop characters, capture shortcuts, Computer Use and terminal observer windows do not apply to this edition.

## Capture only what you want to share

Enable screenshot and pin tools in **Settings → Extras**. Use **F1** for region selection, annotation and redaction. Review the selection before copying, saving or sending it. **Ask Bot** is available when the current model explicitly supports image input. Copy, annotation and pinning do not require an image model. **F3** pins an image from the clipboard.

Required system permissions are requested when a feature needs them. Manual capture is not continuous desktop recording. Computer-use plugins are separate: actions may use the foreground, pointer and keyboard.

## Notes, reminders and connected services

Notebook contains Markdown notes you and Bot can read and edit. Tell Bot which preferences or project facts to keep. Notes are not model training, and you remain in control of their contents.

Ask for a reminder in the conversation. Scheduling needs the app to remain running and is affected by sleep and notification permissions; it is not an always-on cloud alarm.

Pair a Weixin or Telegram private chat to receive replies and later task results where you last sent a message. Send a message in the app or Web chat to bring replies back there. The full conversation stays available in both.

## Make room

Move, resize or hide the character. Closing chat or settings keeps Bot running; hiding it does not cancel work. **Quit** ends the app and pauses resident reminders. See [troubleshooting](../troubleshooting/) if a connection or feature is unavailable.
