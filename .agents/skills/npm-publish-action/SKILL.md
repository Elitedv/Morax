---
name: npm-publish-action
description: Production-grade automated publishing workflow and runbook for releasing packages to npm and GitHub Packages on GitHub Releases with provenance.
license: MIT
---

# npm Package Publish via GitHub Actions

This skill provides the exact, production-tested automated workflow to publish packages to both **npm (public registry)** and **GitHub Packages** whenever a new GitHub Release is published.

---

## 1. Secrets Configuration in GitHub (What You Must Add)

Before running the action, configure the required secret in your GitHub repository:

### `NPM_TOKEN` (Required Manual Setup)

You need to generate an authentication token from [npmjs.com](https://www.npmjs.com) and add it to your GitHub repository secrets.

#### Step 1: Generate the Token on npmjs.com

1. Log in to your account at [npmjs.com](https://www.npmjs.com).
2. Click your profile avatar in the top right $\rightarrow$ **Access Tokens**.
3. Click **Generate New Token**:
   - **Option A: Granular Access Token (Recommended)**:
     - **Token name**: `GitHub Actions Publish`
     - **Expiration**: Select your preferred expiry duration.
     - **Permissions**: Under **Packages and scopes**, select **Read and write**.
     - **Select packages**: Choose `Only select packages` (e.g. `create-morax`) or `All packages`.
   - **Option B: Classic Token**:
     - Select **Automation** (bypasses interactive two-factor authentication prompts for CI/CD).
4. Copy the generated token string immediately.

#### Step 2: Add `NPM_TOKEN` to GitHub Secrets

1. Go to your repository on GitHub: `https://github.com/<owner>/<repo>`.
2. Click **Settings** (tab along the top navigation).
3. In the left-hand sidebar, expand **Secrets and variables** $\rightarrow$ click **Actions**.
4. Under **Repository secrets**, click the green **New repository secret** button.
5. Set:
   - **Name**: `NPM_TOKEN`
   - **Secret**: Paste your copied npm token.
6. Click **Add secret**.

---

### What You Do NOT Need to Add:

- **`GITHUB_TOKEN`**: This is provided **automatically** by GitHub on every run. The workflow includes `permissions: packages: write`, which grants the built-in token permission to push packages to `npm.pkg.github.com`.
- **`HUSKY`**: Handled directly in the workflow environment variables (`env: HUSKY: 0`).

---

## 2. GitHub Actions Workflow

Save this file in `.github/workflows/publish.yml`:

```yaml
name: Publish create-morax

on:
  release:
    types: [published]
  workflow_dispatch:

concurrency:
  group: publish-create-morax
  cancel-in-progress: false

jobs:
  publish:
    name: Publish to npm and GitHub Packages
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      id-token: write
    env:
      HUSKY: 0

    steps:
      - name: Checkout
        uses: actions/checkout@v5

      - name: Setup pnpm
        uses: pnpm/action-setup@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
          cache-dependency-path: pnpm-lock.yaml

      - name: Verify git tag matches package version
        if: github.event_name == 'release'
        working-directory: apps/cli
        run: |
          TAG="${{ github.event.release.tag_name }}"
          TAG="${TAG#v}"
          PKG="$(node -p "require('./package.json').version")"
          if [ "$TAG" != "$PKG" ]; then
            echo "Release tag v${TAG} does not match create-morax version ${PKG}"
            exit 1
          fi

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Build CLI
        run: pnpm --filter create-morax build

      - name: Configure npm registry
        uses: actions/setup-node@v4
        with:
          node-version: 22
          registry-url: https://registry.npmjs.org

      - name: Publish to npm
        working-directory: apps/cli
        run: npm publish --access public --provenance
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

      - name: Resolve GitHub Packages scope
        id: ghpkg
        run: echo "scope=@$(echo '${{ github.repository_owner }}' | tr '[:upper:]' '[:lower:]')" >> "$GITHUB_OUTPUT"

      - name: Configure GitHub Packages registry
        uses: actions/setup-node@v4
        with:
          node-version: 22
          registry-url: https://npm.pkg.github.com
          scope: ${{ steps.ghpkg.outputs.scope }}

      - name: Scope package name for GitHub Packages
        working-directory: apps/cli
        env:
          SCOPE: ${{ steps.ghpkg.outputs.scope }}
        run: |
          node -e "
            const fs = require('fs');
            const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
            pkg.name = process.env.SCOPE + '/create-morax';
            fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
            console.log('Publishing GitHub Package as', pkg.name);
          "

      - name: Publish to GitHub Packages
        working-directory: apps/cli
        run: npm publish --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

_(If adapting for a different repository or package, update `apps/cli` to your package folder and `create-morax` to your package name)._

---

## 3. Important Gotchas Solved in This Workflow

1. **Triggering on GitHub Releases Only**:
   - `on: release: types: [published]` ensures publishing is only triggered when you publish a GitHub release, not on regular code commits or local git tag pushes.
   - `workflow_dispatch:` allows manual one-click re-runs from the Actions tab if needed.

2. **Supply Chain Security & Provenance**:
   - `permissions: id-token: write` paired with `npm publish --provenance` cryptographically signs the release with GitHub OIDC attestations on npmjs.com.

3. **Release Tag vs. Version Integrity**:
   - The workflow asserts that `${{ github.event.release.tag_name }}` (e.g. `v2.0.6`) strictly matches `"version"` in `package.json` (`2.0.6`). If they differ, the job fails before touching npm.

4. **Avoiding pnpm Version Conflicts**:
   - Do not pass `with: version:` to `pnpm/action-setup@v4` if your root `package.json` already has `"packageManager": "pnpm@..."`. The action automatically detects and uses that version.

5. **Valid UTF-8 in `package.json` (No BOM)**:
   - Ensure `package.json` does not contain a hidden UTF-8 Byte Order Mark (`\uFEFF`), which causes Node's `JSON.parse` to crash with `SyntaxError: Unexpected token ''`.

---

## 4. Release Runbook

Follow these steps for every release:

1. **Bump Version**: Update `"version"` in [apps/cli/package.json](file:///c:/Users/runak/Coding/Development/morax/apps/cli/package.json) (e.g., `2.0.6`).
2. **Commit and Push to `main`**:
   ```bash
   git commit -am "chore(release): create-morax v2.0.6"
   git push origin main
   ```
3. **Draft & Publish GitHub Release**:
   - Navigate to `https://github.com/<owner>/<repo>/releases/new`
   - Create tag matching the version: `v2.0.6` (targeting `main`).
   - Title: `v2.0.6`
   - Click **Publish release**.
4. **Automated Publishing**:
   - The workflow activates automatically.
   - You can monitor real-time build & publish status under the **Actions** tab.
