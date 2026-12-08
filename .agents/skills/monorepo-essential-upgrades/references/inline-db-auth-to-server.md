# Sub-Skill: `inline-db-auth-to-server`

Move `@packages/db` (`packages/db`) and/or `@packages/auth` (`packages/auth`) directly into `apps/server/`, remove the standalone package folder(s), and update all imports, environment files, scripts, and workspace documentation.

---

## 1. Confirm Scope with the User

Before moving files, check which packages exist (`packages/db`, `packages/auth`) and confirm whether the user wants to inline:

1. Both `packages/db` and `packages/auth` into `apps/server` (default if both exist), or
2. Only `packages/db`, or
3. Only `packages/auth` (note: if `packages/auth` depends on `@packages/db` and `packages/db` is kept as a package, keep `@packages/db` in `apps/server/package.json`).

---

## 2. Move `packages/db` into `apps/server` (if selected)

1. **Copy source & Drizzle files**:
   - Move `packages/db/src/*` -> `apps/server/src/db/` (`client.ts`, `index.ts`, `schema/`, `seed/`).
   - Move `packages/db/drizzle/` (if present) -> `apps/server/drizzle/`.
   - Move `packages/db/drizzle.config.ts` -> `apps/server/drizzle.config.ts` and update:
     - `schema: './src/db/schema/index.ts'`
     - `out: './drizzle'`
     - Load `.env` from `apps/server/.env` (or `path.resolve(configDir, '.env')`) and preserve strict `Missing required environment variable: <NAME>` checks.
2. **Clean `apps/server/src/db/client.ts`**:
   - Update `dotenv` path to load `apps/server/.env` (e.g. `path.resolve(srcDir, '../../.env')`) without `override: true`, or rely on `--env-file=.env` while keeping the strict `if (!process.env.DATABASE_URL)` / `DB_FILE_NAME` throw.
3. **Update `apps/server` imports**:
   - Replace `@packages/db` imports in `apps/server/src/` (and `apps/server/src/auth/` if auth is also moved) with relative imports (e.g. `./db/index.js` or `../db/index.js`).
4. **Update `apps/server/package.json`**:
   - Remove `'@packages/db': 'workspace:*'` from `dependencies`.
   - Merge `packages/db/package.json` `dependencies` (`drizzle-orm`, `@libsql/client` / `@neondatabase/serverless` / `pg`, etc.) and `devDependencies` (`drizzle-kit`, `@types/pg`, etc.) into `apps/server/package.json`.
   - Copy Drizzle scripts into `apps/server/package.json`:
     - `"db:generate": "drizzle-kit generate"`
     - `"db:migrate": "drizzle-kit migrate"`
     - `"db:push": "drizzle-kit push"`
     - `"db:seed": "tsx src/db/seed/seed.ts"`
     - `"db:studio": "drizzle-kit studio"`
     - `"db:check": "drizzle-kit check"`
5. **Merge `.env` files**:
   - Merge any missing keys from `packages/db/.env`, `.env.example`, and `.env.production` into `apps/server/.env`, `.env.example`, and `.env.production`.
6. **Delete `packages/db/`** once all references are migrated.

---

## 3. Move `packages/auth` into `apps/server` (if selected)

1. **Copy source files**:
   - Move `packages/auth/src/*` -> `apps/server/src/auth/` (`index.ts`, `origins.ts`, `lib/auth.ts`, `lib/origins.ts`).
2. **Update `apps/server/src/auth/lib/origins.ts` & `auth.ts`**:
   - Update `dotenv` path in `origins.ts` to point to `apps/server/.env` (`path.resolve(libDir, '../../../.env')`) without `override: true`, keeping all strict `Missing required environment variable: ...` checks (no fallback defaults).
   - If `packages/db` was also moved, change `@packages/db` import in `auth.ts` to `../../db/index.js`.
3. **Update `apps/server` imports**:
   - Replace `@packages/auth` imports in `apps/server/src/index.ts` (and any route files) with `./auth/index.js`.
4. **Update `apps/server/package.json`**:
   - Remove `'@packages/auth': 'workspace:*'` from `dependencies`.
   - Merge `better-auth` (and `dotenv` if used) from `packages/auth/package.json` into `apps/server/package.json` `dependencies`.
5. **Merge `.env` files**:
   - Merge any missing keys (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CLIENT_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `COOKIE_DOMAIN`) from `packages/auth/.env`, `.env.example`, and `.env.production` into `apps/server/.env`, `.env.example`, and `.env.production`.
6. **Delete `packages/auth/`** once all references are migrated.

---

## 4. Update Workspace Documentation

Search the repository for `@packages/db`, `packages/db`, `@packages/auth`, and `packages/auth` and update all moved references in:

- `AGENTS.md` (workspace tree, `db:*` commands -> `pnpm --filter server db:*`, database/auth path conventions)
- `README.md` (workspace structure, scripts, and package descriptions)
- `docs/` (`ARCHITECTURE.md`, `DATABASE.md`, `AUTH.md`, etc. — update dependency flow and paths from `packages/db` / `packages/auth` to `apps/server/src/db` / `apps/server/src/auth`)

---

## 5. Verification

Run from the monorepo root:

```bash
pnpm install
pnpm --filter server check
pnpm --filter server build
pnpm --filter server lint
```

Confirm:

- Zero remaining `@packages/db` / `@packages/auth` imports for any deleted package.
- `pnpm --filter server check` (`tsc --noEmit`), `build` (`tsdown`), and `lint` all exit with code `0`.
