---
name: morax
description: Autonomous monorepo scaffolding skill for Morax (create-morax). Use when creating a new PNPM workspace monorepo non-interactively via CLI flags, selecting frontend/backend/database/auth stacks, and relying on Morax's self-healing flag guardrails.
---

# Morax Monorepo Scaffolder Skill

Use `create-morax` non-interactively with flags so you never block on terminal prompts. Morax automatically resolves dependent flags via built-in guardrails instead of failing.

## Quick Presets

```bash
# 1. Default full-stack PNPM monorepo (Next.js + shadcn + @packages/ui + Hono + Drizzle Postgres + Lefthook + AGENTS.md)
npx create-morax@latest my-app --yes

# 2. Full-stack SaaS with Better Auth, Redis, Docker, and curated AI skills
npx create-morax@latest my-saas --yes --web nextjs --server hono --runtime bun --auth --redis --skills

# 3. Minimal React + Express workspace (no DB, no Docker)
npx create-morax@latest my-lite --yes --web react --no-shadcn --no-ui --server express --db none

# 4. API-only backend monorepo
npx create-morax@latest my-api --yes --web skip --server hono --runtime bun --db drizzle --pg-provider neon
```

## Non-Interactive Flag Reference

| Flag                           | Values                                                              | Default (`--yes`)                 | Auto-Guardrail                                                                  |
| :----------------------------- | :------------------------------------------------------------------ | :-------------------------------- | :------------------------------------------------------------------------------ |
| `--name <name>`                | `string`                                                            | `morax-workspace`                 | Also accepted as first positional arg                                           |
| `-y, --yes`                    | `boolean`                                                           | `false`                           | Skips all prompts using defaults                                                |
| `--git` / `--no-git`           | `boolean`                                                           | `true`                            | Auto-enabled when `--hooks` is `husky` or `lefthook`                            |
| `--hooks <type>`               | `lefthook \| husky \| none`                                         | `lefthook`                        | Automatically enables `--git` if not `none`                                     |
| `--web <fw>`                   | `nextjs \| react \| skip`                                           | `nextjs`                          | Auto-set to `nextjs` if `--shadcn` / `--ui` set without `--web`                 |
| `--tailwind` / `--no-tailwind` | `boolean`                                                           | `true`                            | Auto-enabled for Vite when `--shadcn` is enabled                                |
| `--shadcn` / `--no-shadcn`     | `boolean`                                                           | `true`                            | Skipped gracefully when `--web=skip`                                            |
| `--shadcn-preset <code>`       | `string`                                                            | `""`                              | Auto-enables `--shadcn` and `--web=nextjs` if omitted                           |
| `--ui` / `--no-ui`             | `boolean`                                                           | `true`                            | Skipped gracefully when `--web=skip`                                            |
| `--linter <type>`              | `biome \| oxlint \| none`                                           | `biome` (next) / `oxlint` (react) | Matches chosen web framework                                                    |
| `--formatter <type>`           | `prettier \| biome \| none`                                         | `biome` / `prettier`              | Defaults to `biome` when `--linter=biome`                                       |
| `--server <fw>`                | `hono \| express \| none`                                           | `hono`                            | Auto-set to `hono` if `--runtime` / `--deploy` set without `--server`           |
| `--runtime <rt>`               | `node \| bun`                                                       | `node`                            | Ignored gracefully if `--server=none`                                           |
| `--deploy <target>`            | `docker \| vercel \| none`                                          | `docker`                          | Ignored gracefully if `--server=none`                                           |
| `--db <orm>`                   | `drizzle \| none`                                                   | `drizzle`                         | Auto-enabled if `--db-dialect`, `--pg-provider`, `--neon-mode`, or `--auth` set |
| `--db-dialect <d>`             | `postgresql \| sqlite`                                              | `postgresql`                      | Auto-enables `--db=drizzle`; forced to `postgresql` if provider set             |
| `--pg-provider <p>`            | `docker \| neon`                                                    | `docker`                          | Auto-enables `--db=drizzle --db-dialect=postgresql`                             |
| `--neon-mode <m>`              | `serverless \| pool`                                                | `serverless`                      | Auto-enables `--pg-provider=neon --db-dialect=postgresql --db=drizzle`          |
| `--redis` / `--no-redis`       | `boolean`                                                           | `false`                           | Adds Redis service to root `docker-compose.yml`                                 |
| `--auth` / `--no-auth`         | `boolean`                                                           | `false`                           | Auto-enables `--db=drizzle` (`postgresql`)                                      |
| `--agents` / `--no-agents`     | `boolean`                                                           | `true`                            | Generates root `AGENTS.md`                                                      |
| `--docs` / `--no-docs`         | `boolean`                                                           | `false`                           | Generates `docs/`                                                               |
| `--docker-scripts`             | `boolean`                                                           | `true` (if Docker)                | Skipped gracefully if no Docker services active                                 |
| `--license <type>`             | `MIT \| Apache-2.0 \| GPL-3.0 \| BSD-3-Clause \| Unlicense \| none` | `none`                            | Writes root `LICENSE`                                                           |
| `--skills` / `--no-skills`     | `boolean`                                                           | `false`                           | Installs 4 curated `skills.sh` skills                                           |
| `--no-install`                 | `boolean`                                                           | `false`                           | Skips final `pnpm install`                                                      |

## Agent Execution Rules

1. Always pass `--yes` plus only the flags you want to override—Morax handles prerequisite resolution automatically.
2. Check target directory availability before running so you don't overwrite an existing folder.
3. After scaffolding, read the generated `AGENTS.md` in the new workspace root before making edits.
