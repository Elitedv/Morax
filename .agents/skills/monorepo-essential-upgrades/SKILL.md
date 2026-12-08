---
name: monorepo-essential-upgrades
description: Modular multi-task skill for Morax monorepo upgrades and setup tasks (UI package imports, inlining db/auth into apps/server, adding Turborepo caching and task orchestration, app configs, and recurring small refactors). Always asks the user which sub-skills to execute before making changes.
---

# Monorepo Essential Upgrades

This is a **multi-reference skill** containing modular sub-skills for common Morax monorepo configurations and upgrades.

## Mandatory First Step: Ask the User

**STOP before reading sub-skill files or editing any code.**

1. Present the available sub-skills from the **Sub-Skill Registry** below to the user and ask which ones they want to execute:
   - If your environment provides a **multi-select question tool** (e.g. `ask_question` with `is_multi_select: true`), use it to let the user select one or more sub-skills.
   - Otherwise, list the sub-skills in **numbered bullet points** and ask the user to reply with the numbers/names they want to run.
2. **Wait for the user's selection.**
3. Read **only** the `references/*.md` file(s) corresponding to the selected sub-skill(s) and execute them in order.
4. After completing the selected sub-skills, run the verification steps defined in each executed reference file and summarize the exact files changed and command results.

---

## Sub-Skill Registry

| #   | Sub-Skill                  | Description                                                                                                                                                                                                                                              | Reference File                                                        |
| --- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1   | `ui-package-imports`       | Configure `apps/web` (React Vite or Next.js) to import `@packages/ui` components via `@/components/ui/*`, wire `@/hooks/*` and `@/lib/*` fallbacks for `packages/ui` cross-imports, remove deprecated `baseUrl` (`TS5102`), and verify `build` + `lint`. | [ui-package-imports.md](references/ui-package-imports.md)             |
| 2   | `inline-db-auth-to-server` | Move `@packages/db` and/or `@packages/auth` into `apps/server/`, merge `.env*` files and `package.json` deps/scripts, remove the standalone package(s), and update `AGENTS.md`, `README.md`, and `docs/`.                                                | [inline-db-auth-to-server.md](references/inline-db-auth-to-server.md) |
| 3   | `add-turborepo`            | Install `turbo` at the workspace root, configure `turbo.json` with task dependencies and build caching, convert root PNPM scripts to `turbo run`, update `.gitignore` and docs, and verify cache hits.                                                   | [add-turborepo.md](references/add-turborepo.md)                       |

---

## Adding New Sub-Skills

To add a new sub-skill to this collection:

1. Create a focused markdown guide at `references/<sub-skill-name>.md` with **Scope**, **Steps**, and **Verification** sections.
2. Add a new row to the **Sub-Skill Registry** table above.
