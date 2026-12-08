# Contributing to Morax

Thank you for contributing to **Morax**! This guide covers local development setup, architecture principles, and pull request expectations across the monorepo.

## Prerequisites

- **Node.js** `v22+` (`apps/cli` and `apps/mcp` target Node 22)
- **pnpm** `v9.15+` (managed via `packageManager` in root `package.json`)
- **Git**

## Repository Structure

| Package        | Directory                | Purpose                                                                         |
| :------------- | :----------------------- | :------------------------------------------------------------------------------ |
| `create-morax` | [`apps/cli`](./apps/cli) | Core interactive and flag-driven CLI scaffolder (bundled via `tsup`)            |
| `morax-mcp`    | [`apps/mcp`](./apps/mcp) | MCP stdio server exposing CLI schema, guardrail resolver, and scaffolding       |
| `web`          | [`apps/web`](./apps/web) | Next.js documentation and landing web app                                       |
| Shared Docs    | [`docs`](./docs)         | Internal architecture guidelines, local CLI linking guide, and publishing notes |

## Local Setup

1. Fork and clone the repository:

   ```bash
   git clone https://github.com/<your-username>/Morax.git
   cd Morax
   ```

2. Install dependencies from the workspace root:

   ```bash
   pnpm install
   ```

## Common Development Commands

```bash
# Run the Next.js docs & landing site (http://localhost:3000)
pnpm dev

# Build & test the CLI (apps/cli)
pnpm --filter create-morax build
pnpm --filter create-morax test

# Build & typecheck the MCP server (apps/mcp)
pnpm --filter morax-mcp build
pnpm --filter morax-mcp exec tsc --noEmit

# Typecheck & build the web app (apps/web)
pnpm --filter web exec tsc --noEmit
pnpm --filter web build

# Check or apply formatting across the repo
pnpm format:check
pnpm format
```

### Testing `create-morax` Globally

To test live changes to `create-morax` in an external directory, follow [`docs/LOCAL_DEVELOPMENT.md`](./docs/LOCAL_DEVELOPMENT.md):

```bash
pnpm --filter create-morax build
cd apps/cli
npm link --force
```

Run `pnpm --filter create-morax build` after editing CLI source files to immediately test the updated global `create-morax` / `morax` binary.

## Architectural Guidelines

Before adding generators or flags to `apps/cli`, review [`docs/GUIDELINES.md`](./docs/GUIDELINES.md):

1. **Dynamic Installation**: Install dependencies via `pnpm add` at scaffold time rather than hardcoding static version templates.
2. **Delegate to Official CLIs**: Use upstream generators (`create-next-app`, `create-vite`, `shadcn`, etc.) when available and layer workspace wiring cleanly afterward.
3. **Self-Healing Guardrails**: Non-interactive flags in [`apps/cli/src/core/flags.ts`](./apps/cli/src/core/flags.ts) must resolve dependent requirements cleanly (and emit clear adjustments/warnings) rather than leaving broken configurations. Update [`apps/cli/src/core/flags.test.ts`](./apps/cli/src/core/flags.test.ts) when adding or changing flags.

## Formatting & Commit Conventions

- **Formatting**: Configured in [`.prettierrc`](./.prettierrc) (`singleQuote: true`, `trailingComma: "all"`, `tabWidth: 2`, `semi: true`). Husky's pre-commit hook runs `pnpm format` automatically.
- **Commits**: Use [Conventional Commits](https://www.conventionalcommits.org/) with a clear package scope where helpful:
  - `feat(cli): add ...`
  - `fix(mcp): handle ...`
  - `feat(web): update ...`
  - `docs: clarify ...`

## Pull Request Checklist

- [ ] Keep changes scoped cleanly to the relevant package(s).
- [ ] Pass `pnpm --filter create-morax test` (if `apps/cli` or `apps/mcp` was modified).
- [ ] Pass `pnpm --filter web exec tsc --noEmit` and ESLint cleanly (if `apps/web` was modified).
- [ ] Verify formatting with `pnpm format:check`.
- [ ] Update corresponding docs (`apps/web`, `README.md`, or `.agents/skills/`) if CLI flags, presets, or MCP tools changed.
