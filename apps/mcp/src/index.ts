import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  FLAG_SCHEMA,
  resolveFlagGuardrails,
  type RawCliFlags,
  type ResolvedMonorepoConfig,
} from '../../cli/src/core/flags.js';
import {
  formatCliCommand,
  resolveCliInvocation,
  runCliProcess,
} from './launcher.js';

function getServerDir(): string {
  const entry = fileURLToPath(import.meta.url);
  try {
    return path.dirname(fs.realpathSync(entry));
  } catch {
    return path.dirname(entry);
  }
}

function getPackageVersion(serverDir: string): string {
  try {
    const pkgPath = path.resolve(serverDir, '../package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    return pkg.version || '1.0.1';
  } catch {
    return '1.0.1';
  }
}

const scaffoldOptionsSchema = z.object({
  name: z.string().min(1).optional().describe('Workspace directory name'),
  git: z.boolean().optional().describe('Initialize local Git repository'),
  hooks: z
    .enum(['lefthook', 'husky', 'none'])
    .optional()
    .describe('Git hooks manager (auto-enables git if not none)'),
  web: z
    .enum(['nextjs', 'react', 'skip'])
    .optional()
    .describe('Frontend framework in apps/web'),
  tailwind: z
    .boolean()
    .optional()
    .describe(
      'Install Tailwind CSS v4 (auto-enabled for Vite React when shadcn is true)',
    ),
  shadcn: z.boolean().optional().describe('Initialize shadcn UI in apps/web'),
  shadcnPreset: z
    .string()
    .optional()
    .describe(
      'Optional shadcn preset code (auto-enables shadcn; defaults web to nextjs if omitted, works with web="react" too)',
    ),
  ui: z.boolean().optional().describe('Create shared @packages/ui library'),
  linter: z.enum(['biome', 'oxlint', 'none']).optional(),
  formatter: z.enum(['prettier', 'biome', 'none']).optional(),
  server: z.enum(['hono', 'express', 'none']).optional(),
  runtime: z.enum(['node', 'bun']).optional(),
  deploy: z.enum(['docker', 'vercel', 'none']).optional(),
  db: z.enum(['drizzle', 'none']).optional(),
  dbDialect: z.enum(['postgresql', 'sqlite']).optional(),
  pgProvider: z.enum(['docker', 'neon']).optional(),
  neonMode: z.enum(['serverless', 'pool']).optional(),
  redis: z.boolean().optional(),
  auth: z
    .boolean()
    .optional()
    .describe(
      'Setup @packages/auth Better Auth (auto-enables drizzle + postgresql)',
    ),
  agents: z.boolean().optional().describe('Generate root AGENTS.md'),
  docs: z.boolean().optional().describe('Generate workspace docs/'),
  dockerScripts: z.boolean().optional(),
  license: z
    .enum(['MIT', 'Apache-2.0', 'GPL-3.0', 'BSD-3-Clause', 'Unlicense', 'none'])
    .optional(),
  skills: z
    .boolean()
    .optional()
    .describe('Install curated skills.sh agent skills'),
  install: z
    .boolean()
    .optional()
    .describe('Run final pnpm install (default true)'),
});

type ScaffoldInput = z.infer<typeof scaffoldOptionsSchema>;

function toRawFlags(input: ScaffoldInput): RawCliFlags {
  return {
    help: false,
    version: false,
    yes: true,
    react: false,
    next: false,
    name: input.name,
    git: input.git,
    hooks: input.hooks,
    web: input.web,
    tailwind: input.tailwind,
    shadcn: input.shadcn,
    shadcnPreset: input.shadcnPreset,
    ui: input.ui,
    linter: input.linter,
    formatter: input.formatter,
    server: input.server,
    runtime: input.runtime,
    deploy: input.deploy,
    db: input.db,
    dbDialect: input.dbDialect,
    pgProvider: input.pgProvider,
    neonMode: input.neonMode,
    redis: input.redis,
    auth: input.auth,
    agents: input.agents,
    docs: input.docs,
    dockerScripts: input.dockerScripts,
    license: input.license,
    skills: input.skills,
    install: input.install ?? true,
  };
}

function buildCliArgs(cfg: ResolvedMonorepoConfig): string[] {
  const args: string[] = [
    cfg.name,
    '--yes',
    cfg.git ? '--git' : '--no-git',
    '--hooks',
    cfg.hooks,
    '--web',
    cfg.web,
    cfg.tailwind ? '--tailwind' : '--no-tailwind',
    cfg.shadcn ? '--shadcn' : '--no-shadcn',
    cfg.ui ? '--ui' : '--no-ui',
    '--linter',
    cfg.linter,
    '--formatter',
    cfg.formatter,
    '--server',
    cfg.server,
    '--runtime',
    cfg.runtime,
    '--deploy',
    cfg.deploy,
    '--db',
    cfg.db,
    cfg.redis ? '--redis' : '--no-redis',
    cfg.auth ? '--auth' : '--no-auth',
    cfg.agents ? '--agents' : '--no-agents',
    cfg.docs ? '--docs' : '--no-docs',
    cfg.dockerScripts ? '--docker-scripts' : '--no-docker-scripts',
    '--license',
    cfg.license,
    cfg.skills ? '--skills' : '--no-skills',
  ];

  if (cfg.shadcnPreset) {
    args.push('--shadcn-preset', cfg.shadcnPreset);
  }
  if (cfg.db === 'drizzle' && cfg.dbDialect) {
    args.push('--db-dialect', cfg.dbDialect);
    if (cfg.pgProvider) {
      args.push('--pg-provider', cfg.pgProvider);
    }
    if (cfg.neonMode) {
      args.push('--neon-mode', cfg.neonMode);
    }
  }
  if (!cfg.install) {
    args.push('--no-install');
  }

  return args;
}

const serverDir = getServerDir();

const server = new McpServer({
  name: 'morax-mcp',
  version: getPackageVersion(serverDir),
});

server.registerTool(
  'list_morax_options',
  {
    title: 'List Morax Options',
    description:
      'Returns all supported create-morax CLI flags, defaults under --yes, and self-healing guardrail rules.',
    inputSchema: {},
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async () => {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              validMonorepoPermutations: 4_560_192,
              flags: FLAG_SCHEMA,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

server.registerTool(
  'resolve_morax_flags',
  {
    title: 'Resolve Morax Flags',
    description:
      'Dry-run Morax flag guardrail resolver. Normalizes partial or dependent options and returns the exact non-interactive CLI command.',
    inputSchema: scaffoldOptionsSchema.shape,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async (input) => {
    const resolved = resolveFlagGuardrails(toRawFlags(input));
    const args = buildCliArgs(resolved.config);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              resolvedConfig: resolved.config,
              adjustments: resolved.adjustments,
              warnings: resolved.warnings,
              cliCommand: formatCliCommand(args),
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

server.registerTool(
  'scaffold_monorepo',
  {
    title: 'Scaffold Morax Monorepo',
    description:
      'Executes create-morax non-interactively in the given target directory with automatic flag guardrails.',
    inputSchema: {
      cwd: z
        .string()
        .min(1)
        .describe(
          'Parent directory where the new monorepo folder will be created (created automatically if missing)',
        ),
      ...scaffoldOptionsSchema.shape,
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  },
  async ({ cwd, ...input }, extra) => {
    const resolved = resolveFlagGuardrails(toRawFlags(input));
    const args = buildCliArgs(resolved.config);

    let targetCwd = path.resolve(cwd);
    if (fs.existsSync(targetCwd)) {
      if (!fs.statSync(targetCwd).isDirectory()) {
        throw new Error(`Target cwd is not a directory: ${targetCwd}`);
      }
    } else {
      fs.mkdirSync(targetCwd, { recursive: true });
    }
    try {
      targetCwd = fs.realpathSync.native(targetCwd);
    } catch {
      targetCwd = fs.realpathSync(targetCwd);
    }

    const projectPath = path.join(targetCwd, resolved.config.name);
    if (fs.existsSync(projectPath)) {
      const stat = fs.statSync(projectPath);
      if (!stat.isDirectory() || fs.readdirSync(projectPath).length > 0) {
        throw new Error(
          `Target directory "${projectPath}" already exists and is not empty. Choose a different workspace name or empty the directory.`,
        );
      }
    }

    const localCliBin = path.resolve(serverDir, '../../cli/dist/index.js');
    const invocation = resolveCliInvocation({
      localCliBin,
      cliArgs: args,
    });

    const progressToken = extra?._meta?.progressToken;
    let step = 0;

    const { stdout, stderr } = await runCliProcess({
      cwd: targetCwd,
      invocation,
      signal: extra?.signal,
      onProgress:
        progressToken !== undefined
          ? (message) => {
              step += 1;
              void extra
                .sendNotification({
                  method: 'notifications/progress',
                  params: {
                    progressToken,
                    progress: step,
                    message,
                  },
                })
                .catch(() => {});
            }
          : undefined,
    });

    const nextSteps = [
      ...(resolved.config.agents
        ? [`Read ${path.join(projectPath, 'AGENTS.md')} before editing files.`]
        : []),
      `cd ${projectPath}`,
      ...(resolved.config.install ? [] : ['pnpm install']),
      'pnpm dev',
    ];

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              projectPath,
              cliCommand: formatCliCommand(args),
              resolvedConfig: resolved.config,
              adjustments: resolved.adjustments,
              warnings: resolved.warnings,
              nextSteps,
              stdout,
              stderr,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('Morax MCP Server error:', err);
  process.exit(1);
});
