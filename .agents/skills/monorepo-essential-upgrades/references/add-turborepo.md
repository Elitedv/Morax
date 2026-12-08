# Sub-Skill: `add-turborepo`

Install and configure **Turborepo** (`turbo`) in a Morax PNPM workspace monorepo so existing `pnpm` scripts leverage Turborepo's task orchestration, build caching, and parallel execution without breaking PNPM workspace resolution.

---

## 1. Inspect the Monorepo

1. Read the root `package.json`, `pnpm-workspace.yaml`, and `.gitignore`.
2. Verify `packageManager` is set in root `package.json` (e.g. `"packageManager": "pnpm@9.15.4"`). Turborepo requires `packageManager` in root `package.json` to infer the workspace manager and lockfile. If missing, detect the installed version with `pnpm -v` and add it.
3. Scan all workspace `package.json` files across `apps/*` and `packages/*` to inventory:
   - Existing scripts (`dev`, `build`, `start`, `lint`, `typecheck` / `check-types`, `test`, `db:*`, etc.).
   - Frameworks and build output directories:
     - **Next.js**: `.next/**`, `!.next/cache/**`
     - **Vite / tsup / tsc / library packages**: `dist/**`, `build/**`
   - Environment variables used at build time (`.env*` files, `NEXT_PUBLIC_*`, `VITE_*`, `DATABASE_URL`, etc.).

---

## 2. Install `turbo` at the Workspace Root

Install `turbo` as a root devDependency using PNPM's `-Dw` flags:

```bash
pnpm add -Dw turbo
```

---

## 3. Create `turbo.json`

Create `turbo.json` at the repository root using the Turborepo v2 `tasks` schema (not the legacy `pipeline` key):

```json
{
  "$schema": "https://turbo.build/schema.json",
  "ui": "tui",
  "globalDependencies": ["**/.env.*local"],
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": ["$TURBO_DEFAULT$", ".env*"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**", "build/**"]
    },
    "lint": {
      "dependsOn": ["^lint"]
    },
    "typecheck": {
      "dependsOn": ["^typecheck"]
    },
    "check-types": {
      "dependsOn": ["^check-types"]
    },
    "test": {
      "dependsOn": ["^build"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "clean": {
      "cache": false
    }
  }
}
```

Adjust `tasks` to match the repo's actual scripts:

- Only include `typecheck` or `check-types` (or both) if workspace packages define them, and add any custom env vars that affect build outputs to `env` or `passThroughEnv` (for example `NEXT_PUBLIC_*`, `VITE_*`, or `NODE_ENV`).
- If a workspace package has a `db:generate` or codegen step that `build` or `dev` depends on, add `"db:generate": { "cache": false }` and include `"^db:generate"` in `build.dependsOn`.

---

## 4. Convert Root `package.json` Scripts to Turbo

Update the root `package.json` `"scripts"` so standard PNPM commands orchestrate through `turbo run` while keeping workspace-level formatting/tooling intact:

```json
{
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck",
    "clean": "turbo run clean"
  }
}
```

- Preserve any existing root-only scripts (such as `prepare`, `format`, `format:check`, or targeted `build:cli` scripts) unless they are meant to run across workspaces.
- If the repo had `pnpm -r ...` or `pnpm --filter ...` commands for `dev`, `build`, `lint`, or `test`, replace those with `turbo run <task>` (or `turbo run <task> --filter=<pkg>` when targeting a single app).

---

## 5. Update `.gitignore` and Documentation

1. Ensure `.gitignore` ignores Turborepo's local cache directory:
   ```gitignore
   .turbo
   ```
2. Check `README.md`, `AGENTS.md`, or `docs/` for references to raw `pnpm -r` / `pnpm --filter` task commands and update them to reflect Turborepo (`pnpm build`, `pnpm dev`, `turbo run ...`) if present.

---

## 6. Verification

Run the converted root scripts and verify both execution and build caching:

```bash
pnpm build
pnpm build
pnpm lint
```

Confirm:

1. `pnpm build` exits with code `0` on the first run.
2. The second `pnpm build` run reports Turborepo cache hits (`FULL TURBO` / `cached`) for cacheable workspace packages.
3. `pnpm lint` exits with code `0`.
