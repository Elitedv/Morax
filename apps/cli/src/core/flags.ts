import { parseArgs } from 'node:util';
import type {
  DbDialect,
  FormatterType,
  GitHookType,
  LinterType,
  NeonConnectionMode,
  OrmType,
  PostgresProvider,
  ServerDeploymentTarget,
  ServerFramework,
  ServerRuntime,
  WebFramework,
} from '../types/index.js';
import type { LicenseType } from '../modules/workspace/license.js';

export interface RawCliFlags {
  help: boolean;
  version: boolean;
  yes: boolean;
  react: boolean;
  next: boolean;
  name?: string;
  git?: boolean;
  hooks?: GitHookType;
  web?: WebFramework;
  tailwind?: boolean;
  shadcn?: boolean;
  shadcnPreset?: string;
  ui?: boolean;
  linter?: LinterType;
  formatter?: FormatterType;
  server?: ServerFramework;
  runtime?: ServerRuntime;
  deploy?: ServerDeploymentTarget;
  db?: OrmType;
  dbDialect?: DbDialect;
  pgProvider?: PostgresProvider;
  neonMode?: NeonConnectionMode;
  redis?: boolean;
  auth?: boolean;
  agents?: boolean;
  docs?: boolean;
  dockerScripts?: boolean;
  license?: LicenseType | 'none';
  skills?: boolean;
  install: boolean;
}

export interface ResolvedMonorepoConfig {
  name: string;
  git: boolean;
  hooks: GitHookType;
  web: WebFramework;
  tailwind: boolean;
  shadcn: boolean;
  shadcnPreset: string;
  ui: boolean;
  linter: LinterType;
  formatter: FormatterType;
  server: ServerFramework;
  runtime: ServerRuntime;
  deploy: ServerDeploymentTarget;
  db: OrmType;
  dbDialect?: DbDialect;
  pgProvider?: PostgresProvider;
  neonMode?: NeonConnectionMode;
  redis: boolean;
  auth: boolean;
  agents: boolean;
  docs: boolean;
  dockerScripts: boolean;
  license: LicenseType | 'none';
  skills: boolean;
  install: boolean;
}

export interface FlagResolutionResult {
  isNonInteractive: boolean;
  raw: RawCliFlags;
  config: ResolvedMonorepoConfig;
  adjustments: string[];
  warnings: string[];
}

export interface FlagDescriptor {
  flag: string;
  values: string;
  defaultYes: string;
  guardrail: string;
}

export const FLAG_SCHEMA: FlagDescriptor[] = [
  {
    flag: '-y, --yes',
    values: 'boolean',
    defaultYes: 'false',
    guardrail: 'Skip all interactive prompts using smart defaults',
  },
  {
    flag: '--name <name>',
    values: 'string',
    defaultYes: 'morax-workspace',
    guardrail: 'Also accepted as first positional argument',
  },
  {
    flag: '--git / --no-git',
    values: 'boolean',
    defaultYes: 'true',
    guardrail: 'Auto-enabled if --hooks is lefthook or husky',
  },
  {
    flag: '--hooks <type>',
    values: 'lefthook | husky | none',
    defaultYes: 'lefthook',
    guardrail: 'Automatically enables --git when not none',
  },
  {
    flag: '--web <framework>',
    values: 'nextjs | react | skip',
    defaultYes: 'nextjs',
    guardrail: 'Auto-set to nextjs if --shadcn or --ui set without --web',
  },
  {
    flag: '--tailwind / --no-tailwind',
    values: 'boolean',
    defaultYes: 'true',
    guardrail: 'Auto-enabled for Vite when --shadcn is enabled',
  },
  {
    flag: '--shadcn / --no-shadcn',
    values: 'boolean',
    defaultYes: 'true',
    guardrail: 'Skipped gracefully when --web=skip',
  },
  {
    flag: '--shadcn-preset <code>',
    values: 'string',
    defaultYes: '""',
    guardrail:
      'Auto-enables --shadcn; defaults --web to nextjs if omitted (works with --web=react too)',
  },
  {
    flag: '--ui / --no-ui',
    values: 'boolean',
    defaultYes: 'true',
    guardrail: 'Skipped gracefully when --web=skip',
  },
  {
    flag: '--linter <type>',
    values: 'biome | oxlint | none',
    defaultYes: 'biome (next) / oxlint (react)',
    guardrail: 'Adapts default to chosen web framework',
  },
  {
    flag: '--formatter <type>',
    values: 'prettier | biome | none',
    defaultYes: 'biome / prettier',
    guardrail: 'Defaults to biome when --linter=biome',
  },
  {
    flag: '--server <framework>',
    values: 'hono | express | none',
    defaultYes: 'hono',
    guardrail: 'Auto-set to hono if --runtime or --deploy set without --server',
  },
  {
    flag: '--runtime <runtime>',
    values: 'node | bun',
    defaultYes: 'node',
    guardrail: 'Ignored gracefully if --server=none',
  },
  {
    flag: '--deploy <target>',
    values: 'docker | vercel | none',
    defaultYes: 'docker',
    guardrail: 'Ignored gracefully if --server=none',
  },
  {
    flag: '--db <orm>',
    values: 'drizzle | none',
    defaultYes: 'drizzle',
    guardrail:
      'Auto-enabled if --db-dialect, --pg-provider, --neon-mode, or --auth set',
  },
  {
    flag: '--db-dialect <dialect>',
    values: 'postgresql | sqlite',
    defaultYes: 'postgresql',
    guardrail:
      'Auto-enables --db=drizzle; forced to postgresql if provider set',
  },
  {
    flag: '--pg-provider <provider>',
    values: 'docker | neon',
    defaultYes: 'docker',
    guardrail: 'Auto-enables --db=drizzle --db-dialect=postgresql',
  },
  {
    flag: '--neon-mode <mode>',
    values: 'serverless | pool',
    defaultYes: 'serverless',
    guardrail:
      'Auto-enables --pg-provider=neon --db-dialect=postgresql --db=drizzle',
  },
  {
    flag: '--redis / --no-redis',
    values: 'boolean',
    defaultYes: 'false',
    guardrail: 'Adds Redis service to root docker-compose.yml',
  },
  {
    flag: '--auth / --no-auth',
    values: 'boolean',
    defaultYes: 'false',
    guardrail: 'Auto-enables --db=drizzle (postgresql) for Better Auth schemas',
  },
  {
    flag: '--agents / --no-agents',
    values: 'boolean',
    defaultYes: 'true',
    guardrail: 'Generates root AGENTS.md',
  },
  {
    flag: '--docs / --no-docs',
    values: 'boolean',
    defaultYes: 'false',
    guardrail: 'Generates workspace docs/',
  },
  {
    flag: '--docker-scripts / --no-docker-scripts',
    values: 'boolean',
    defaultYes: 'true (if Docker)',
    guardrail: 'Only runs when Docker Postgres or Redis is active',
  },
  {
    flag: '--license <type>',
    values: 'MIT | Apache-2.0 | GPL-3.0 | BSD-3-Clause | Unlicense | none',
    defaultYes: 'none',
    guardrail: 'Writes root LICENSE file',
  },
  {
    flag: '--skills / --no-skills',
    values: 'boolean',
    defaultYes: 'false',
    guardrail: 'Installs curated skills.sh agent skills non-interactively',
  },
  {
    flag: '--no-install',
    values: 'boolean',
    defaultYes: 'false',
    guardrail: 'Skips final pnpm install',
  },
];

function oneOf<T extends string>(
  value: string | undefined,
  allowed: readonly T[],
  flagName: string,
): T | undefined {
  if (value === undefined) return undefined;
  const normalized = value.trim() as T;
  if (allowed.includes(normalized)) return normalized;
  throw new Error(
    `Invalid value "${value}" for ${flagName}. Expected one of: ${allowed.join(', ')}`,
  );
}

/**
 * Parses process.argv into structured raw flags with Node's built-in parseArgs.
 */
export function parseCliFlags(argv: string[]): RawCliFlags {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    allowNegative: true,
    strict: true,
    options: {
      help: { type: 'boolean', short: 'h', default: false },
      version: { type: 'boolean', short: 'v', default: false },
      yes: { type: 'boolean', short: 'y', default: false },
      react: { type: 'boolean', short: 'r', default: false },
      nextjs: { type: 'boolean', short: 'n', default: false },
      next: { type: 'boolean', default: false },
      name: { type: 'string' },
      git: { type: 'boolean' },
      hooks: { type: 'string' },
      web: { type: 'string' },
      tailwind: { type: 'boolean' },
      shadcn: { type: 'boolean' },
      'shadcn-preset': { type: 'string' },
      ui: { type: 'boolean' },
      linter: { type: 'string' },
      formatter: { type: 'string' },
      server: { type: 'string' },
      runtime: { type: 'string' },
      deploy: { type: 'string' },
      db: { type: 'string' },
      'db-dialect': { type: 'string' },
      'pg-provider': { type: 'string' },
      'neon-mode': { type: 'string' },
      redis: { type: 'boolean' },
      auth: { type: 'boolean' },
      agents: { type: 'boolean' },
      docs: { type: 'boolean' },
      'docker-scripts': { type: 'boolean' },
      license: { type: 'string' },
      skills: { type: 'boolean' },
      install: { type: 'boolean', default: true },
    },
  });

  const rawName = (values.name as string | undefined) ?? positionals[0];

  return {
    help: Boolean(values.help),
    version: Boolean(values.version),
    yes: Boolean(values.yes),
    react: Boolean(values.react),
    next: Boolean(values.nextjs || values.next),
    name: rawName ? rawName.trim() : undefined,
    git: values.git as boolean | undefined,
    hooks: oneOf(
      values.hooks as string | undefined,
      ['lefthook', 'husky', 'none'] as const,
      '--hooks',
    ),
    web: oneOf(
      values.web as string | undefined,
      ['nextjs', 'react', 'skip'] as const,
      '--web',
    ),
    tailwind: values.tailwind as boolean | undefined,
    shadcn: values.shadcn as boolean | undefined,
    shadcnPreset: values['shadcn-preset'] as string | undefined,
    ui: values.ui as boolean | undefined,
    linter: oneOf(
      values.linter as string | undefined,
      ['biome', 'oxlint', 'none'] as const,
      '--linter',
    ),
    formatter: oneOf(
      values.formatter as string | undefined,
      ['prettier', 'biome', 'none'] as const,
      '--formatter',
    ),
    server: oneOf(
      values.server as string | undefined,
      ['hono', 'express', 'none'] as const,
      '--server',
    ),
    runtime: oneOf(
      values.runtime as string | undefined,
      ['node', 'bun'] as const,
      '--runtime',
    ),
    deploy: oneOf(
      values.deploy as string | undefined,
      ['docker', 'vercel', 'none'] as const,
      '--deploy',
    ),
    db: oneOf(
      values.db as string | undefined,
      ['drizzle', 'none'] as const,
      '--db',
    ),
    dbDialect: oneOf(
      values['db-dialect'] as string | undefined,
      ['postgresql', 'sqlite'] as const,
      '--db-dialect',
    ),
    pgProvider: oneOf(
      values['pg-provider'] as string | undefined,
      ['docker', 'neon'] as const,
      '--pg-provider',
    ),
    neonMode: oneOf(
      values['neon-mode'] as string | undefined,
      ['serverless', 'pool'] as const,
      '--neon-mode',
    ),
    redis: values.redis as boolean | undefined,
    auth: values.auth as boolean | undefined,
    agents: values.agents as boolean | undefined,
    docs: values.docs as boolean | undefined,
    dockerScripts: values['docker-scripts'] as boolean | undefined,
    license: oneOf(
      values.license as string | undefined,
      [
        'MIT',
        'Apache-2.0',
        'GPL-3.0',
        'BSD-3-Clause',
        'Unlicense',
        'none',
      ] as const,
      '--license',
    ),
    skills: values.skills as boolean | undefined,
    install: values.install !== false,
  };
}

/**
 * Self-healing guardrail resolver: converts partial or dependent CLI flags into
 * a guaranteed valid Morax monorepo configuration without failing.
 */
export function resolveFlagGuardrails(raw: RawCliFlags): FlagResolutionResult {
  const adjustments: string[] = [];
  const warnings: string[] = [];

  const hasAnyMonorepoFlag =
    raw.yes ||
    raw.name !== undefined ||
    raw.git !== undefined ||
    raw.hooks !== undefined ||
    raw.web !== undefined ||
    raw.tailwind !== undefined ||
    raw.shadcn !== undefined ||
    raw.shadcnPreset !== undefined ||
    raw.ui !== undefined ||
    raw.linter !== undefined ||
    raw.formatter !== undefined ||
    raw.server !== undefined ||
    raw.runtime !== undefined ||
    raw.deploy !== undefined ||
    raw.db !== undefined ||
    raw.dbDialect !== undefined ||
    raw.pgProvider !== undefined ||
    raw.neonMode !== undefined ||
    raw.redis !== undefined ||
    raw.auth !== undefined ||
    raw.agents !== undefined ||
    raw.docs !== undefined ||
    raw.dockerScripts !== undefined ||
    raw.license !== undefined ||
    raw.skills !== undefined ||
    raw.install === false;

  const isNonInteractive = hasAnyMonorepoFlag && !raw.react && !raw.next;

  // 1. Name
  const name =
    raw.name || (raw.react || raw.next ? 'my-app' : 'morax-workspace');

  // 2. Git & Hooks guardrail
  let hooks: GitHookType = raw.hooks ?? 'lefthook';
  let git: boolean = raw.git ?? true;
  if (raw.hooks && raw.hooks !== 'none') {
    if (raw.git === false) {
      git = true;
      adjustments.push(
        `Enabled --git automatically because --hooks=${raw.hooks} requires an initialized Git repository.`,
      );
    } else if (raw.git === undefined) {
      git = true;
      adjustments.push(`Enabled --git automatically for --hooks=${raw.hooks}.`);
    }
  } else if (raw.git === false && raw.hooks === undefined) {
    git = false;
    hooks = 'none';
  }

  // 3. Web, Tailwind, Shadcn, Shared UI guardrail
  let web: WebFramework = raw.web ?? 'nextjs';
  let shadcnPreset = (raw.shadcnPreset ?? '').trim();
  let shadcn = raw.shadcn ?? (shadcnPreset ? true : true);
  let ui = raw.ui ?? true;
  let tailwind = raw.tailwind ?? true;

  if (
    raw.web === undefined &&
    (raw.shadcn === true || raw.ui === true || Boolean(shadcnPreset))
  ) {
    web = 'nextjs';
    adjustments.push(
      'Selected --web=nextjs automatically for frontend UI options.',
    );
  }

  if (web === 'skip') {
    if (raw.shadcn === true || raw.ui === true || Boolean(shadcnPreset)) {
      warnings.push(
        'Skipped --shadcn / --ui because --web=skip has no frontend app.',
      );
    }
    shadcn = false;
    shadcnPreset = '';
    ui = false;
    tailwind = false;
  } else if (web === 'react') {
    if (shadcn && raw.tailwind === false) {
      tailwind = true;
      adjustments.push(
        'Enabled --tailwind automatically because --shadcn requires Tailwind CSS v4.',
      );
    }
  }

  // 4. Linter & Formatter
  const linter: LinterType =
    raw.linter ?? (web === 'nextjs' ? 'biome' : 'oxlint');
  const formatter: FormatterType =
    raw.formatter ?? (linter === 'biome' ? 'biome' : 'prettier');

  // 5. Backend Server, Runtime & Deployment guardrail
  let server: ServerFramework = raw.server ?? 'hono';
  if (
    raw.server === undefined &&
    (raw.runtime !== undefined || raw.deploy !== undefined)
  ) {
    server = 'hono';
    adjustments.push(
      'Selected --server=hono automatically because --runtime/--deploy requires a backend server.',
    );
  }

  let runtime: ServerRuntime = raw.runtime ?? 'node';
  let deploy: ServerDeploymentTarget = raw.deploy ?? 'docker';

  if (server === 'none') {
    if (
      raw.runtime !== undefined ||
      (raw.deploy !== undefined && raw.deploy !== 'none')
    ) {
      warnings.push(
        'Ignored --runtime / --deploy because --server=none has no backend.',
      );
    }
    runtime = 'node';
    deploy = 'none';
  }

  // 6. Database & Better Auth guardrail
  let db: OrmType = raw.db ?? 'drizzle';
  let dbDialect: DbDialect | undefined = raw.dbDialect;
  let pgProvider: PostgresProvider | undefined = raw.pgProvider;
  let neonMode: NeonConnectionMode | undefined = raw.neonMode;

  if (neonMode !== undefined) {
    if (
      raw.pgProvider === 'docker' ||
      raw.dbDialect === 'sqlite' ||
      raw.db === 'none'
    ) {
      adjustments.push(
        'Resolved --db=drizzle --db-dialect=postgresql --pg-provider=neon automatically because --neon-mode was specified.',
      );
    }
    pgProvider = 'neon';
    dbDialect = 'postgresql';
    db = 'drizzle';
  } else if (pgProvider !== undefined) {
    if (raw.dbDialect === 'sqlite' || raw.db === 'none') {
      adjustments.push(
        `Resolved --db=drizzle --db-dialect=postgresql automatically because --pg-provider=${pgProvider} requires PostgreSQL.`,
      );
    }
    dbDialect = 'postgresql';
    db = 'drizzle';
  } else if (dbDialect !== undefined && db === 'none') {
    db = 'drizzle';
    adjustments.push(
      `Enabled --db=drizzle automatically because --db-dialect=${dbDialect} was specified.`,
    );
  }

  let auth = raw.auth ?? false;
  if (auth && db === 'none') {
    db = 'drizzle';
    dbDialect = dbDialect ?? 'postgresql';
    pgProvider = pgProvider ?? 'docker';
    adjustments.push(
      'Enabled --db=drizzle (postgresql) automatically because --auth requires @packages/db.',
    );
  }

  if (db === 'drizzle') {
    dbDialect = dbDialect ?? 'postgresql';
    if (dbDialect === 'postgresql') {
      pgProvider = pgProvider ?? 'docker';
      if (pgProvider === 'neon') {
        neonMode = neonMode ?? 'serverless';
      } else {
        neonMode = undefined;
      }
    } else {
      pgProvider = undefined;
      neonMode = undefined;
    }
  } else {
    dbDialect = undefined;
    pgProvider = undefined;
    neonMode = undefined;
    auth = false;
  }

  // 7. Redis & Docker Scripts guardrail
  const redis = raw.redis ?? false;
  const isPostgresDocker =
    db === 'drizzle' && dbDialect === 'postgresql' && pgProvider === 'docker';
  const hasDocker = isPostgresDocker || redis;

  let dockerScripts = raw.dockerScripts ?? hasDocker;
  if (raw.dockerScripts === true && !hasDocker) {
    dockerScripts = false;
    warnings.push(
      'Skipped --docker-scripts because neither Docker PostgreSQL nor Redis is enabled.',
    );
  }

  // 8. Extras & Skills
  const agents = raw.agents ?? true;
  const docs = raw.docs ?? false;
  const license: LicenseType | 'none' = raw.license ?? 'none';
  const skills = raw.skills ?? false;

  return {
    isNonInteractive,
    raw,
    config: {
      name,
      git,
      hooks,
      web,
      tailwind,
      shadcn,
      shadcnPreset,
      ui,
      linter,
      formatter,
      server,
      runtime,
      deploy,
      db,
      dbDialect,
      pgProvider,
      neonMode,
      redis,
      auth,
      agents,
      docs,
      dockerScripts,
      license,
      skills,
      install: raw.install,
    },
    adjustments,
    warnings,
  };
}

export function formatCliHelp(): string {
  const rows = FLAG_SCHEMA.map(
    (item) => `  ${item.flag.padEnd(36)} ${item.guardrail}`,
  ).join('\n');

  return `
create-morax — Next-Gen PNPM Workspace & Monorepo Scaffolder CLI

Usage:
  npx create-morax [project-name] [flags]

Quick Examples:
  npx create-morax my-app --yes
  npx create-morax my-app --yes --web nextjs --server hono --hooks husky --no-git
  npx create-morax my-app --yes --auth --redis --skills

Flags & Auto-Guardrails:
${rows}
`;
}
