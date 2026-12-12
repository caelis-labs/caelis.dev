---
title: "Get started"
description: "Install the runtime and skill together, then try a read-only task."
project: "desktop-world"
productVersion: "v0.7.2"
sourceRepo: "desktop-world"
sourceRef: "72e00136751137a16b8d5c4bed1100edfe4f0740"
sourcePath: "docs/install.md"
---

## Choose an installation method

Check the [platform requirements](../). For Caelis, DSH, agy, OpenCode, Pi or Grok Build, follow the [official installer guide](https://github.com/caelis-labs/desktop-world/blob/main/install.md) to prepare a stable package, verify it and confirm setup. In Caelis, follow the [plugin registration steps](https://github.com/caelis-labs/desktop-world/blob/v0.7.2/docs/install-caelis.md) and start a new session.

Other hosts with stdio MCP and skill support can run `dtw mcp` and load `skills/dtw` from the same verified package. Skip manual registration if the plugin already provides the server.

## Observe before acting

Open a temporary document and ask your agent for a read-only check.

> Use Desktop World to describe the current editor window, document title and visible controls. Do not click or type.

Once you confirm the window, try editing a line, saving a new copy and reopening it for verification. Input can take foreground focus or use the pointer. If an action has an uncertain outcome, inspect the state before repeating it.
