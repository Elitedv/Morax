# Sub-Skill: `ui-package-imports`

Configure a frontend web app (`apps/web` or any website in `apps/*`, whether **React + Vite** or **Next.js**) so `@packages/ui` components are imported cleanly via `@/components/ui/*` and all internal cross-imports inside `packages/ui` (`@/hooks/*`, `@/lib/*`, `@/lib/highlighter`, etc.) resolve in TypeScript, Vite/Next.js, and linters.

---

## 1. Inspect the Target Workspace

1. Identify the target web app directory (default: `apps/web`, or ask if multiple web apps exist).
2. Detect the framework:
   - **Vite + React**: `vite.config.ts` / `vite.config.mts` and `tsconfig.app.json` exist.
   - **Next.js**: `next.config.*` and `tsconfig.json` exist.
3. Check `packages/ui/src/` to see which internal directories exist (`components/`, `hooks/`, `lib/`, etc.) and whether any components cross-import `@/hooks/*` or `@/lib/*` (for example `sidebar.tsx` importing `@/hooks/use-mobile` or `use-highlighted-code.ts` importing `@/lib/highlighter`).
4. Determine whether the web app uses `src/` (`./src/...`) or root-level folders (`./...`).

---

## 2. Update TypeScript Configs (`tsconfig.json` & `tsconfig.app.json`)

Update `compilerOptions.paths` in:

- **Vite + React**: **both** `tsconfig.app.json` and `tsconfig.json` (if it has `compilerOptions`).
- **Next.js**: `tsconfig.json`.

Apply these changes:

1. **Remove deprecated `baseUrl`** from `compilerOptions` if present (prevents `TS5102` under TypeScript 7+).
2. **Add fallback `paths`** (replacing `./src/` with `./` if the app has no `src/` folder):

```json
{
  "compilerOptions": {
    "paths": {
      "@/components/*": [
        "./src/components/*",
        "../../packages/ui/src/components/*"
      ],
      "@/hooks/*": ["./src/hooks/*", "../../packages/ui/src/hooks/*"],
      "@/lib/*": ["./src/lib/*", "../../packages/ui/src/lib/*"],
      "@/*": ["./src/*"]
    }
  }
}
```

> [!NOTE]
> Place `@/components/*`, `@/hooks/*`, and `@/lib/*` **before** `@/*` so TypeScript checks local app files first and falls back to `../../packages/ui/src/*` without breaking local app imports.

---

## 3. Update `vite.config.ts` (Vite + React Only)

If the app uses Vite, update `resolve.alias` in `vite.config.ts` (or `.mts`/`.js`) so cross-imports inside `packages/ui` resolve at bundle time too.

Place specific `@packages/ui` aliases **before** the catch-all `'@'` alias:

```ts
resolve: {
  alias: {
    '@/components/ui': path.resolve(
      import.meta.dirname,
      '../../packages/ui/src/components/ui',
    ),
    '@/hooks': path.resolve(
      import.meta.dirname,
      '../../packages/ui/src/hooks',
    ),
    '@/lib/highlighter': path.resolve(
      import.meta.dirname,
      '../../packages/ui/src/lib/highlighter',
    ),
    '@': path.resolve(import.meta.dirname, './src'),
  },
}
```

- If `apps/web` has no local `src/lib/` files other than `utils.ts`, you can alias `@/lib/utils` or `@/lib/highlighter` individually (or `@/lib` if `apps/web` doesn't define its own `@/lib/*` modules) so local app `@/lib/*` imports aren't shadowed.
- Ensure `import path from 'path';` is imported at the top of `vite.config.ts`.

---

## 4. Update App Imports

Search the target web app's `src/` (or `app/` / `components/`) for direct `@packages/ui/components/ui/*` imports and update them to `@/components/ui/*`:

```ts
// Before
import { Button } from '@packages/ui/components/ui/button';

// After
import { Button } from '@/components/ui/button';
```

---

## 5. Verification

Run both build/typecheck and lint for the target web app (e.g. `web`):

```bash
pnpm --filter web build
pnpm --filter web lint
```

Confirm both exit with code `0` and zero TypeScript, Vite/Next.js, or lint errors.
