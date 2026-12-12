---
title: "Desktop World"
description: "Connect agents to local apps with MCP and a matching skill."
project: "desktop-world"
productVersion: "v0.7.2"
sourceRepo: "desktop-world"
sourceRef: "72e00136751137a16b8d5c4bed1100edfe4f0740"
sourcePath: "README.md"
---

Desktop World (DTW) exposes two MCP tools. Discover applications with `apps`, then use `exec` in a specific app to inspect its windows, locate controls or capture a region. After editing a document, for example, reopen it and check the saved text.

[Install and get started](./quickstart/) · [Latest release](https://github.com/caelis-labs/desktop-world/releases/latest)

## Platform requirements

- **macOS** requires Apple Silicon, macOS 14.2 or later, and Accessibility and Screen Recording permissions for the launching host.
- **Windows x64** uses UI Automation and normally sends input to the foreground window.
- **Linux x86_64 and arm64** require glibc 2.39 or later and a local native X11 session. Check the [platform matrix](https://github.com/caelis-labs/desktop-world/blob/v0.7.2/docs/product-matrix.md) for required extensions.

This is a standalone desktop runtime. Caelis Bot’s headless Linux service has no Computer Use support.

## Attribution

Selected native and scripting mechanisms are adapted from [trycua/cua](https://github.com/trycua/cua). DTW runs its own native runtime. See the [third-party notices](https://github.com/caelis-labs/desktop-world/blob/v0.7.2/THIRD_PARTY_NOTICES.md).
