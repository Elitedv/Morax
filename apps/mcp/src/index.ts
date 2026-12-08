import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  FLAG_SCHEMA,
  resolveFlagGuardrails,
  type RawCliFlags,
  type ResolvedMonorepoConfig,
} from '../../cli/src/core/flags.js';
import { resolveCliInvocation } from './launcher.js';

const execFileAsync = promisify(execFile);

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
    .describe('Install Tailwind CSS v4 (for Vite React)'),
  shadcn: z.boolean().optional().describe('Initialize shadcn UI in apps/web'),
  shadcnPreset: z
    .string()
    .optional()
    .describe('Optional shadcn preset code (auto-enables shadcn + nextjs)'),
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

const server = new McpServer({
  name: 'morax-mcp',
  version: '1.0.0',
});

server.tool(
  'list_morax_options',
  'Returns all supported create-morax CLI flags, defaults under --yes, and self-healing guardrail rules.',
  {},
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

server.tool(
  'resolve_morax_flags',
  'Dry-run Morax flag guardrail resolver. Normalizes partial or dependent options and returns the exact non-interactive CLI command.',
  scaffoldOptionsSchema.shape,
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
              cliCommand: `npx create-morax@latest ${args.join(' ')}`,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

server.tool(
  'scaffold_monorepo',
  'Executes create-morax non-interactively in the given target directory with automatic flag guardrails.',
  {
    cwd: z
      .string()
      .min(1)
      .describe(
        'Parent directory where the new monorepo folder will be created',
      ),
    ...scaffoldOptionsSchema.shape,
  },
  async ({ cwd, ...input }) => {
    const targetCwd = path.resolve(cwd);
    if (!fs.existsSync(targetCwd) || !fs.statSync(targetCwd).isDirectory()) {
      throw new Error(
        `Target cwd does not exist or is not a directory: ${targetCwd}`,
      );
    }

    const resolved = resolveFlagGuardrails(toRawFlags(input));
    const args = buildCliArgs(resolved.config);

    const here = path.dirname(fileURLToPath(import.meta.url));
    const localCliBin = path.resolve(here, '../../cli/dist/index.js');
    const invocation = resolveCliInvocation({
      localCliBin,
      cliArgs: args,
    });

    let stdout = '';
    let stderr = '';
    try {
      const result = await execFileAsync(invocation.command, invocation.args, {
        cwd: targetCwd,
        maxBuffer: 10 * 1024 * 1024,
        windowsVerbatimArguments: invocation.windowsVerbatimArguments,
      });
      stdout = result.stdout;
      stderr = result.stderr;
    } catch (error: unknown) {
      const err = error as {
        message?: string;
        stdout?: string;
        stderr?: string;
      };
      const details = [err.message, err.stderr?.trim(), err.stdout?.trim()]
        .filter(Boolean)
        .join('\n');
      throw new Error(details || 'create-morax execution failed');
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              projectPath: path.join(targetCwd, resolved.config.name),
              resolvedConfig: resolved.config,
              adjustments: resolved.adjustments,
              warnings: resolved.warnings,
              stdout: stdout.trim(),
              stderr: stderr.trim(),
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
