# No Git Add or Commit Policy

## Core Principle

The AI assistant is strictly prohibited from executing `git add`, `git commit`, `git push`, or modifying git staging and history autonomously. All staging, committing, and pushing must remain exclusively under the developer's manual control.

---

## Strict Rules & Enforcement

### 1. Never Stage or Commit Automatically

- ❌ **FORBIDDEN**:
  - Proactively running `git add` or `git add -A` / `git add .`
  - Proactively running `git commit` or `git commit -am "..."`
  - Proactively running `git push` or `git push --tags`
  - Running destructive git actions (`git reset`, `git checkout .`, `git clean`)
- ✅ **REQUIRED**:
  - Make file modifications, run builds, and execute tests as needed.
  - Leave all files unstaged and uncommitted.
  - If appropriate, suggest a concise commit message or command for the developer to run themselves.

### 2. Explicit User Authorization Required

- The AI may **only** run `git add`, `git commit`, or `git push` if the user explicitly instructs it in their prompt (e.g., _"commit this with message X"_, _"run git add and commit"_).
- Even when authorized, the AI should only stage and commit the files relevant to the active task.
