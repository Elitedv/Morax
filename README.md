<div align="center">
  <img src="https://res.cloudinary.com/dnvl8mqba/image/upload/v1779642846/Morax/morax_yhqyn8.webp" alt="Morax" width="64" style="border-radius: 12px;" />
  <h1>Morax</h1>
  <p>
    <strong>The next-generation <code>pnpm</code> monorepo orchestrator.</strong><br />
    Interactive CLI, MCP server, and agent skills for modern TypeScript workspaces.
  </p>

  <p>
    <a href="https://www.npmjs.com/package/create-morax"><img src="https://img.shields.io/npm/v/create-morax?style=flat&color=f97316&label=create-morax" alt="create-morax npm version" /></a>
    <a href="https://www.npmjs.com/package/morax-mcp"><img src="https://img.shields.io/badge/mcp-morax--mcp-18181b?style=flat" alt="morax-mcp" /></a>
    <a href="https://pnpm.io/"><img src="https://img.shields.io/badge/pnpm-9.15-f69220?style=flat" alt="pnpm" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-zinc?style=flat" alt="MIT License" /></a>
  </p>

  <p>
    <a href="https://morax.elitedev.space/docs/introduction">Documentation</a> ·
    <a href="https://morax.elitedev.space/docs/mcp">MCP Server</a> ·
    <a href="https://morax.elitedev.space/docs/skills">Agent Skills</a> ·
    <a href="./CONTRIBUTING.md">Contributing</a>
  </p>
</div>

---

## Why Morax

Instead of cloning static, outdated boilerplates, Morax orchestrates official framework CLIs (`create-next-app`, `create-vite`, `shadcn`), dynamically installs fresh dependencies with `pnpm`, wires `workspace:*` symlinks across apps and packages, and configures developer tooling in one pass.

## Quick Start

```bash
bun create morax@latest
```

Standalone Next.js or React (Vite) app

```bash
bunx create-morax@latest --next
bunx create-morax@latest --react
```

## Architecture

```mermaid
flowchart TD
    Entry["create-morax / morax-mcp"] --> Resolve["Interactive Prompts or Non-Interactive Flags"]
    Resolve --> Root["Bootstrap pnpm-workspace.yaml & Root Tooling"]

    subgraph Parallel ["Parallel Dynamic Orchestration"]
        direction LR
        Apps["Apps · Next.js / React + Vite · Hono / Express"]
        Pkgs["Packages · @packages/ui · db · auth · typescript"]
    end

    Root --> Apps
    Root --> Pkgs
    Apps --> Wire["Wire workspace:* Symlinks & Scoped .env"]
    Pkgs --> Wire
    Wire --> Ready["Docker / Vercel · Lefthook / Husky · pnpm install"]

    style Entry fill:#f97316,stroke:#fb923c,stroke-width:2px,color:#09090b
    style Resolve fill:#18181b,stroke:#f97316,stroke-width:1.5px,color:#fafafa
    style Root fill:#18181b,stroke:#3f3f46,stroke-width:1.5px,color:#fafafa
    style Parallel fill:#09090b,stroke:#27272a,stroke-dasharray: 4 4,color:#a1a1aa
    style Apps fill:#18181b,stroke:#f97316,stroke-width:1.2px,color:#fafafa
    style Pkgs fill:#18181b,stroke:#f97316,stroke-width:1.2px,color:#fafafa
    style Wire fill:#ea580c,stroke:#fb923c,stroke-width:1.5px,color:#ffffff
    style Ready fill:#18181b,stroke:#16a34a,stroke-width:1.8px,color:#fafafa
```

## Supported Stack

| Layer                         | Options                                                                                     |
| :---------------------------- | :------------------------------------------------------------------------------------------ |
| **Web (`apps/web`)**          | Next.js (App Router, Tailwind v4, shadcn/ui) or React (Vite + TypeScript)                   |
| **API (`apps/server`)**       | Hono or Express targeting Node.js or Bun, with Docker or Vercel configs                     |
| **Shared UI (`packages/ui`)** | Cross-app `@packages/ui` component library pre-linked via `workspace:*`                     |
| **Database (`packages/db`)**  | Drizzle ORM with PostgreSQL (Docker or Neon serverless/pool) or SQLite, plus optional Redis |
| **Auth (`packages/auth`)**    | Better Auth wired directly into your database and server                                    |
| **Quality & DevOps**          | Biome, Oxlint, Prettier, Lefthook or Husky git hooks, Docker Compose, and `AGENTS.md`       |

## MCP Server & Agent Skills

Use Morax natively inside Cursor, Antigravity, Claude Desktop, or other AI coding agents.

### Model Context Protocol (`morax-mcp`)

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

Exposes `list_morax_options`, `resolve_morax_flags`, and `scaffold_monorepo` over `stdio`. See [apps/mcp/README.md](./apps/mcp/README.md) or the [MCP Docs](https://morax.elitedev.space/docs/mcp) for setup details.

### Agent Skills (`skills.sh`)

```bash
# Autonomous monorepo scaffolding skill
npx skills add Elitedv/morax --skill morax

# Post-scaffold monorepo upgrade workflows
npx skills add Elitedv/morax --skill monorepo-essential-upgrades
```

## Repository Packages

| Package        | Location                 | Description                                                                                |
| :------------- | :----------------------- | :----------------------------------------------------------------------------------------- |
| `create-morax` | [`apps/cli`](./apps/cli) | Core CLI scaffolder and non-interactive flag orchestrator                                  |
| `morax-mcp`    | [`apps/mcp`](./apps/mcp) | MCP stdio server for agent-driven monorepo creation                                        |
| `web`          | [`apps/web`](./apps/web) | Documentation site and landing page ([morax.elitedev.space](https://morax.elitedev.space)) |

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) for local setup, coding conventions, and pull request guidelines.

## License

MIT — see [LICENSE](./LICENSE).
