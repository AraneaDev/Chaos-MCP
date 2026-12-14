<div align="center">

# Chaos-MCP

<img src="assets/mark.svg" width="56" alt="">

**Would your tests catch a double booking?**

[Install](#installation) · [Guide](GUIDE.md) · [Tool page](https://aranea.dev/tools/chaos-mcp)

[![Release](https://img.shields.io/github/v/release/AraneaDev/Chaos-MCP?label=release)](https://github.com/AraneaDev/Chaos-MCP/releases)
[![Tool page](https://img.shields.io/badge/tool%20page-aranea.dev-0b7285)](https://aranea.dev/tools/chaos-mcp)
[![CI](https://img.shields.io/github/actions/workflow/status/AraneaDev/Chaos-MCP/ci.yml?label=CI)](https://github.com/AraneaDev/Chaos-MCP/actions/workflows/ci.yml)
[![Tests](https://img.shields.io/badge/tests-3697%20passing-2b8a3e)](tests/)
[![Coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FAraneaDev%2FChaos-MCP%2Fgh-pages%2Fcoverage.json)](https://github.com/AraneaDev/Chaos-MCP/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/AraneaDev/Chaos-MCP?label=license&color=yellow)](./LICENSE)
[![Language](https://img.shields.io/github/languages/top/AraneaDev/Chaos-MCP)](https://github.com/AraneaDev/Chaos-MCP)
[![Last commit](https://img.shields.io/github/last-commit/AraneaDev/Chaos-MCP?label=last%20commit)](https://github.com/AraneaDev/Chaos-MCP/commits/main)
[![Conventional Commits](https://img.shields.io/badge/commits-conventional-fe5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org/)
[![MCP Observatory](https://mcpobservatory.com/servers/github:AraneaDev/Chaos-MCP/badge.svg)](https://mcpobservatory.com/servers/github:AraneaDev/Chaos-MCP/security)
[![Status](https://img.shields.io/badge/status-in%20development-orange)](#quick-start)

</div>

Chaos-MCP changes a copy of your code, runs your tests and shows which changes slipped through. Use it from an MCP client to check one file or rank the files in a Git diff.

## Installation

Build from source with Node.js 24.11 or newer. The npm package is unpublished.

```bash
git clone https://github.com/AraneaDev/Chaos-MCP.git
cd Chaos-MCP
npm ci
npm run build
server="$PWD/build/index.js"
```

In the same shell, switch to the project you want to test. Register the server with your client.

```bash
cd /path/to/your/project
claude mcp add chaos-mcp -- node "$server"
# Or with Codex
codex mcp add chaos-mcp -- node "$server"
```

For a Vitest project, run `npm install --save-dev @stryker-mutator/core @stryker-mutator/vitest-runner`. See [engine setup](GUIDE.md#prerequisites-language-mutation-tools) for Python, Rust and PHP, or use the [container runners](GUIDE.md#container-execution).

Run only trusted projects. Tests execute project code, and the default sandbox can share dependencies with your working tree. See [sandbox settings](GUIDE.md#sandbox-dependencies) and [allowed roots](GUIDE.md#auditing-workspaces-outside-the-working-directory).

## Quick start

Suppose `src/tickets.ts` contains this rule.

```ts
export function canBook(seats: number) {
  return seats > 0
}
```

Tests for one seat and minus one seat both pass if `>` becomes `>=`. That change lets someone book the last seat twice.

1. Ask your client to run `estimate_audit`, then `audit_code_resilience`, with `{"filePath":"src/tickets.ts"}`. Save the returned `runId`.
2. If the boundary change survives, add `expect(canBook(0)).toBe(false)` to the test suite. Leave the source unchanged.
3. Repeat the audit with the same `filePath` and the saved `runId`. Look for the change under `nowKilled`.

[Try the example](https://aranea.dev/tools/chaos-mcp) · [Read the full calls and results](GUIDE.md#quick-start) · [Rank files with triage](GUIDE.md#batch-triage-triage_test_coverage)
