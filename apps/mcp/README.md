# morax-mcp

Official [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server for **Morax (`create-morax`)** — enabling AI coding agents to inspect CLI options, resolve self-healing flag guardrails, and scaffold full PNPM monorepos non-interactively over `stdio`.

## Quick Setup

Add `morax` to your MCP client configuration (`mcp_config.json`, Claude Desktop, Cursor, etc.):

```json
{
  "mcpServers": {
    "morax": {
      "command": "npx",
      "args": ["-y", "morax-mcp"]
    }
  }
}
```

## Available Tools

- **`list_morax_options`**: Lists all supported CLI flags, enum choices, defaults, guardrail dependency rules, and the total valid monorepo configuration space.
- **`resolve_morax_flags`**: Dry-run guardrail resolver that auto-corrects flag dependencies (for example, enabling `--git` when hooks are requested, or enabling `--db drizzle --db-dialect postgresql` when `--auth` is enabled) and returns the normalized `create-morax` CLI command.
- **`scaffold_monorepo`**: Executes `create-morax` non-interactively in a target `cwd` using the resolved guardrail configuration.

## Documentation

Full documentation is available at [morax.elitedev.space/docs/mcp](https://morax.elitedev.space/docs/mcp).
