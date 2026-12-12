---
title: "Tools and automation"
description: "Extend a workspace and run a single prompt."
sidebar: {"order": 6}
project: "caelis"
sourceRepo: "caelis"
sourceRef: "7f912a8be5315c1e85e3d17cd0fcedf9509658e1"
sourcePath: "README.md"
productVersion: "v0.93.4"
---

## Bring your tools

Caelis supports MCP servers, skills and plugins alongside file and command tools. Add only tools appropriate for the workspace, and review project configuration before trusting it. External ACP agents may expose different tools and permissions.

## Run a single prompt

From your project directory, after connecting a model:

```sh
caelis -p "Summarize this repository."
caelis -p "Review the changes." -format json
caelis -p "Run the tests." -format jsonl
```

Text is useful for a quick result, JSON for one structured response, and JSONL for streamed events. These commands can use tools; ordinary permissions and approvals still apply. A request to run tests is not proof that they passed: inspect the actual result.

## Connect an ACP client

```sh
caelis acp
```

Use this command in a client that supports ACP stdio. The client’s configuration determines how it starts the process and selects the working directory.

## Check the local Host

Run `caelis service status` to inspect the managed Host. Return to a saved session with `/resume` to review earlier tool results.
