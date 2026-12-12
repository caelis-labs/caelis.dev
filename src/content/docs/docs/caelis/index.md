---
title: "Caelis overview"
description: "An open source agent runtime for the terminal, ACP clients and Go applications."
sidebar: {"order": 0}
editUrl: "https://github.com/caelis-labs/caelis.dev/edit/main/src/content/docs/docs/caelis/index.md"
project: "caelis"
sourceRepo: "caelis"
sourceRef: "e14680c55b19310a050a0710059e67434dcca425"
sourcePath: "README.md"
productVersion: "v0.94.0"
---

Caelis is an open source agent harness. Its terminal interface, one-shot commands and ACP server share the services that manage tools, approvals and durable sessions. You can also embed the [Go Agent SDK](https://github.com/caelis-labs/caelis/tree/v0.94.0/agent-sdk) in your own application and supply your own tools, policies and storage.

When you close a terminal connected to a managed or remote Host, accepted work can keep running. Reconnect to the same Host and data directory to [resume your session](./sessions/). An embedded Host stops with its process.

## Start in three steps

1. [Install Caelis](./installation/).
2. [Connect a model or agent](./connections/).
3. Open a repository and ask for a concrete outcome.

```text
Map this repository and explain how to run its tests.
```

Your launch directory is the workspace. Sessions live locally; use `/resume` to return to earlier conversations.

## Bring a team together

Use `/team` to configure participant roles. You can follow a participant, send text or images, and coordinate work from the main conversation. See [participants](./participants/).

Local storage and execution are separate from inference: model requests go to your selected provider or external agent. Review [approvals and sandboxing](./safety/) before broadening tool access.

## Extend the workspace

Use MCP servers, skills and plugins to bring in tools. Project MCP configuration requires workspace trust.

Caelis can also run a single prompt or serve an ACP client. See [tools and automation](./workflows/) for a first example.
