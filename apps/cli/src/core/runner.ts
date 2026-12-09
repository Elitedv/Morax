import path from 'path';
import { spinner } from '@clack/prompts';
import pc from 'picocolors';
import { removeBunLockfiles } from '../utils/cleanBunLock.js';

import { startCli } from './startcli.js';
import {
  runPreflightChecks,
  checkTargetDirectory,
  checkBunAvailable,
} from './preflight.js';
import { promptWorkspaceName } from './workspaceName.js';
import {
  askLinter,
  askFormatter,
  askGitHooks,
  askRedis,
  askServerRuntime,
} from './prompts.js';
import { endCli } from './endcli.js';
import { runCommand } from '../utils/exec.js';

import { runReactScaffolder } from '../standalone/react-runner.js';
import { runNextScaffolder } from '../standalone/next-runner.js';

import { makeDirectories } from '../modules/workspace/directories.js';
import { setupReadme } from '../modules/workspace/readme.js';
import { promptAndSetupExtras } from '../modules/workspace/extras.js';
import { promptAndInstallSkills } from '../modules/skills/index.js';
import { setupRootEnv } from '../modules/workspace/env.js';
import { commitInitialProject, runGitSetup } from '../modules/git/git.js';
import { runHuskySetup } from '../modules/git/husky.js';
import { runLefthookSetup } from '../modules/git/lefthook.js';
import { runBiomeSetup } from '../modules/quality/biome.js';
import { runOxlintSetup } from '../modules/quality/oxlint.js';
import { runPrettierSetup } from '../modules/quality/prettier.js';
import { runTypescriptSetup } from '../modules/packages/typescript.js';
import {
  runDatabaseSetup,
  promptDatabase,
} from '../modules/packages/db/index.js';
import {
  runServerSetup,
  promptServerFramework,
  promptServerDeployment,
  setupServerDeployment,
} from '../modules/apps/server/index.js';
import { addWeb } from '../modules/apps/web/index.js';
import { promptUiPackage, runUiSetup } from '../modules/packages/ui/index.js';
import { setupAuth, promptAuth } from '../modules/packages/auth/index.js';
import { setupDocker } from '../modules/docker/index.js';
import { installSkills } from '../modules/skills/index.js';
import type { FlagResolutionResult } from './flags.js';
import type {
  DbSelection,
  GitHookType,
  ServerRuntime,
} from '../types/index.js';

export async function runWorkspaceScaffolder(
  options: {
    react?: boolean;
    next?: boolean;
    flags?: FlagResolutionResult;
  } = {},
) {
  // 1. Greet and display premium logo
  startCli();

  // 2. Preflight checks (Enforce Node.js v22+ and check tools)
  await runPreflightChecks();

  const flagResult = options.flags;
  const isNonInteractive = Boolean(flagResult?.isNonInteractive);
  const cfg = flagResult?.config;

  if (isNonInteractive && flagResult) {
    for (const msg of flagResult.adjustments) {
      console.log(pc.cyan(`ℹ [guardrail] ${msg}`));
    }
    for (const warn of flagResult.warnings) {
      console.log(pc.yellow(`⚠ [guardrail] ${warn}`));
    }
    if (flagResult.adjustments.length > 0 || flagResult.warnings.length > 0) {
      console.log('');
    }
  }

  const isMonorepo = !options.react && !options.next;

  // 3. Prompt for Name (or use CLI flag / positional name)
  const name = isNonInteractive
    ? cfg!.name
    : (flagResult?.raw.name ?? (await promptWorkspaceName(isMonorepo)));
  const projectPath = path.join(process.cwd(), name);

  // 4. Verify target directory is clean and available
  await checkTargetDirectory(projectPath, name);

  if (options.react) {
    await runReactScaffolder(name, projectPath);
    return;
  }

  if (options.next) {
    await runNextScaffolder(name, projectPath);
    return;
  }

  // 5. Initialize workspace folders and pnpm-workspace.yaml
  await makeDirectories(name, projectPath);

  // =========================================================================
  // STEP 1: Git Repository & Git Hooks (Ask -> Setup)
  // =========================================================================
  const gitInitialized = await runGitSetup(
    projectPath,
    isNonInteractive ? cfg!.git : undefined,
  );

  let gitHook: GitHookType = 'none';
  if (gitInitialized) {
    gitHook = isNonInteractive ? cfg!.hooks : await askGitHooks();
    if (gitHook === 'husky') {
      await runHuskySetup(projectPath, gitInitialized);
    } else if (gitHook === 'lefthook') {
      await runLefthookSetup(
        projectPath,
        gitInitialized,
        isNonInteractive ? cfg!.formatter !== 'none' : true,
        isNonInteractive ? cfg!.linter !== 'none' : true,
      );
    }
  }

  // =========================================================================
  // STEP 2: Frontend Web Application (Ask -> Setup)
  // =========================================================================
  const webFramework = await addWeb(
    projectPath,
    isNonInteractive
      ? {
          framework: cfg!.web,
          tailwind: cfg!.tailwind,
          shadcn: cfg!.shadcn,
          shadcnPreset: cfg!.shadcnPreset,
        }
      : undefined,
  );

  // =========================================================================
  // STEP 3: Code Quality & Modular TypeScript (Ask -> Setup)
  // =========================================================================
  const linter = isNonInteractive ? cfg!.linter : await askLinter(webFramework);
  const formatter = isNonInteractive
    ? cfg!.formatter
    : await askFormatter(linter);

  // Execute Biome setup if Biome was chosen for either linting or formatting
  if (linter === 'biome' || formatter === 'biome') {
    await runBiomeSetup(projectPath, {
      linter: linter === 'biome',
      formatter: formatter === 'biome',
    });
  }

  // Execute Oxlint setup if selected
  if (linter === 'oxlint') {
    await runOxlintSetup(projectPath);
  }

  // Execute Prettier setup if selected
  if (formatter === 'prettier') {
    await runPrettierSetup(projectPath);
  }

  // Execute modular TypeScript setup in packages/typescript
  await runTypescriptSetup(projectPath);

  // =========================================================================
  // STEP 3.5: Shared UI Component Library (@packages/ui)
  // =========================================================================
  let hasSharedUi = false;
  if (webFramework !== 'skip') {
    hasSharedUi = isNonInteractive ? cfg!.ui : await promptUiPackage();
    if (hasSharedUi) {
      await runUiSetup(projectPath, linter, formatter, isNonInteractive);
    }
  }

  // =========================================================================
  // STEP 4: Backend Server (Ask Framework, Runtime & Deployment)
  // =========================================================================
  const serverFramework = isNonInteractive
    ? cfg!.server
    : await promptServerFramework();
  let serverRuntime: ServerRuntime = 'node';
  let deployTarget = 'none';
  if (serverFramework !== 'none') {
    serverRuntime = isNonInteractive ? cfg!.runtime : await askServerRuntime();
    if (serverRuntime === 'bun') {
      await checkBunAvailable();
    }
    deployTarget = isNonInteractive
      ? cfg!.deploy
      : await promptServerDeployment(serverFramework);
  }

  // =========================================================================
  // STEP 5: Database & Docker Layer (Ask -> Setup)
  // =========================================================================
  const dbConfig: DbSelection = isNonInteractive
    ? {
        orm: cfg!.db,
        dialect: cfg!.dbDialect,
        postgresProvider: cfg!.pgProvider,
        neonMode: cfg!.neonMode,
      }
    : await promptDatabase();
  const setupRedis = isNonInteractive ? cfg!.redis : await askRedis();

  if (dbConfig.orm !== 'none') {
    await runDatabaseSetup(projectPath, dbConfig, linter);
  }

  // Setup root Docker infrastructure if Postgres (Docker) or Redis is selected
  const isPostgresDocker =
    dbConfig.orm === 'drizzle' &&
    dbConfig.dialect === 'postgresql' &&
    dbConfig.postgresProvider === 'docker';

  if (isPostgresDocker || setupRedis) {
    await setupDocker(projectPath, {
      projectName: name,
      postgres: isPostgresDocker,
      redis: setupRedis,
    });
  }

  // If backend server is configured, execute server setup now with DB awareness
  if (serverFramework !== 'none') {
    await runServerSetup(
      projectPath,
      serverFramework,
      linter,
      dbConfig.orm,
      serverRuntime,
    );

    if (deployTarget !== 'none') {
      await setupServerDeployment({
        projectPath,
        framework: serverFramework,
        runtime: serverRuntime,
        target: deployTarget as any,
      });
    }
  }

  // =========================================================================
  // STEP 6: Authentication Package (@packages/auth) & Environment Files
  // =========================================================================
  let shouldSetupAuth = false;
  if (dbConfig.orm === 'drizzle') {
    shouldSetupAuth = isNonInteractive ? cfg!.auth : await promptAuth();
  }

  // Write per-app and per-package .env, .env.example, and .env.production files
  await setupRootEnv(projectPath, {
    db: dbConfig,
    redis: setupRedis,
    hasServer: serverFramework !== 'none',
    hasAuth: shouldSetupAuth,
    webFramework,
  });

  // Setup Better Auth package (@packages/auth)
  if (shouldSetupAuth) {
    await setupAuth({
      projectPath,
      dialect: dbConfig.dialect,
      serverFramework,
      serverRuntime,
      webFramework,
      hasServer: serverFramework !== 'none',
      hasWeb: webFramework !== 'skip',
      linter,
      formatter,
    });
  }

  // =========================================================================
  // STEP 7: Documentation, AI Agent Guidelines & License (Optional)
  // =========================================================================
  const extras = await promptAndSetupExtras(
    projectPath,
    {
      projectName: name,
      hasServer: serverFramework !== 'none',
      serverFramework: serverFramework !== 'none' ? serverFramework : undefined,
      serverRuntime: serverFramework !== 'none' ? serverRuntime : undefined,
      hasDb: dbConfig.orm !== 'none',
      orm: dbConfig.orm === 'drizzle' ? 'drizzle' : undefined,
      dbDialect: dbConfig.dialect,
      postgresProvider: dbConfig.postgresProvider,
      hasDocker: isPostgresDocker || setupRedis,
      dockerServices: {
        postgres: isPostgresDocker,
        redis: setupRedis,
      },
      hasRedis: setupRedis,
      webFramework,
      linter,
      formatter,
      hasAuth: shouldSetupAuth,
      hasSharedUi,
    },
    isNonInteractive
      ? {
          agents: cfg!.agents,
          docs: cfg!.docs,
          dockerScripts: cfg!.dockerScripts,
          license: cfg!.license,
        }
      : undefined,
  );

  await setupReadme(projectPath, name, {
    hasDb: dbConfig.orm !== 'none',
    orm: dbConfig.orm,
    hasDocker: isPostgresDocker || setupRedis,
    hasDockerScripts: extras.hasScripts,
    hasAuth: shouldSetupAuth,
    dockerServices: {
      postgres: isPostgresDocker,
      redis: setupRedis,
    },
  });

  // =========================================================================
  // STEP 8: AI Agent Skills (skills.sh) (Optional)
  // =========================================================================
  if (isNonInteractive) {
    if (cfg!.skills) {
      await installSkills(projectPath);
    }
  } else {
    await promptAndInstallSkills(projectPath);
  }

  // Sweep any stray bun lockfiles across the workspace before pnpm install
  await removeBunLockfiles(projectPath);

  // Final pnpm install to resolve all workspace packages, symlinks & dependencies
  if (!isNonInteractive || cfg!.install) {
    const s = spinner();
    s.start('Running final workspace package installation...');
    try {
      await runCommand('pnpm install', { cwd: projectPath, silent: true });
      s.stop(
        pc.green(
          '✔ Success: Workspace dependencies and symlinks configured successfully',
        ),
      );
    } catch (error: any) {
      s.stop(pc.red('✖ Warning: Final workspace installation failed'));
      console.error(pc.red(`\nError details: ${error.message || error}`));
    }
  } else {
    console.log(pc.dim('ℹ Skipping final pnpm install (--no-install)'));
  }

  // Create initial Git commit if Git was initialized
  if (gitInitialized) {
    await commitInitialProject(projectPath);
  }

  // Complete and show finish screen
  endCli(name, projectPath, {
    hasDb: dbConfig.orm !== 'none',
    orm: dbConfig.orm,
    hasDocker: isPostgresDocker || setupRedis,
    hasDockerScripts: extras.hasScripts,
    dockerServices: {
      postgres: isPostgresDocker,
      redis: setupRedis,
    },
  });
}
