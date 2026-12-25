<!-- aranea-top:start -->
<div align="center">

<h1><picture>
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light.svg">
  <img src="assets/banner.svg" alt="Chaos-MCP: Would your tests catch a double booking?" width="100%">
</picture></h1>

[Install](#install) · [Tool page](https://aranea.dev/tools/chaos-mcp)

[![Release](https://img.shields.io/github/v/release/AraneaDev/Chaos-MCP?label=release&labelColor=191d26&color=00744a)](https://github.com/AraneaDev/Chaos-MCP/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/AraneaDev/Chaos-MCP/ci.yml?branch=main&label=CI&labelColor=191d26)](https://github.com/AraneaDev/Chaos-MCP/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/AraneaDev/Chaos-MCP?label=license&labelColor=191d26&color=5b3fe0)](LICENSE)
[![MCP Observatory](https://mcpobservatory.com/servers/github:AraneaDev/Chaos-MCP/badge.svg)](https://mcpobservatory.com/servers/github:AraneaDev/Chaos-MCP)

</div>
<!-- aranea-top:end -->

Chaos-MCP changes a copy of your code, runs your tests and shows which changes slipped through. Use it from an MCP client to check one file or rank the files in a Git diff.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="assets/audit-light.svg">
  <img src="assets/audit.svg" alt="An audit of src/tickets.ts: four of five changes were caught, and seats > 0 turned into seats >= 0 slipped through">
</picture>

## Install

Build from source with Node.js 24.11 or newer. There is no npm package.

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

<!-- aranea-end:start -->

---

[Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [License](LICENSE)

See the other [Aranea tools](https://aranea.dev/tools).

<!-- aranea-end:end -->
