#!/usr/bin/env node

// src/index.ts
import fs2 from "fs";
import path2 from "path";
import { fileURLToPath } from "url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// ../cli/src/core/flags.ts
import { parseArgs } from "util";
var FLAG_SCHEMA = [
  {
    flag: "-y, --yes",
    values: "boolean",
    defaultYes: "false",
    guardrail: "Skip all interactive prompts using smart defaults"
  },
  {
    flag: "--name <name>",
    values: "string",
    defaultYes: "morax-workspace",
    guardrail: "Also accepted as first positional argument"
  },
  {
    flag: "--git / --no-git",
    values: "boolean",
    defaultYes: "true",
    guardrail: "Auto-enabled if --hooks is lefthook or husky"
  },
  {
    flag: "--hooks <type>",
    values: "lefthook | husky | none",
    defaultYes: "lefthook",
    guardrail: "Automatically enables --git when not none"
  },
  {
    flag: "--web <framework>",
    values: "nextjs | react | skip",
    defaultYes: "nextjs",
    guardrail: "Auto-set to nextjs if --shadcn or --ui set without --web"
  },
  {
    flag: "--tailwind / --no-tailwind",
    values: "boolean",
    defaultYes: "true",
    guardrail: "Auto-enabled for Vite when --shadcn is enabled"
  },
  {
    flag: "--shadcn / --no-shadcn",
    values: "boolean",
    defaultYes: "true",
    guardrail: "Skipped gracefully when --web=skip"
  },
  {
    flag: "--shadcn-preset <code>",
    values: "string",
    defaultYes: '""',
    guardrail: "Auto-enables --shadcn; defaults --web to nextjs if omitted (works with --web=react too)"
  },
  {
    flag: "--ui / --no-ui",
    values: "boolean",
    defaultYes: "true",
    guardrail: "Skipped gracefully when --web=skip"
  },
  {
    flag: "--linter <type>",
    values: "biome | oxlint | none",
    defaultYes: "biome (next) / oxlint (react)",
    guardrail: "Adapts default to chosen web framework"
  },
  {
    flag: "--formatter <type>",
    values: "prettier | biome | none",
    defaultYes: "biome / prettier",
    guardrail: "Defaults to biome when --linter=biome"
  },
  {
    flag: "--server <framework>",
    values: "hono | express | none",
    defaultYes: "hono",
    guardrail: "Auto-set to hono if --runtime or --deploy set without --server"
  },
  {
    flag: "--runtime <runtime>",
    values: "node | bun",
    defaultYes: "node",
    guardrail: "Ignored gracefully if --server=none"
  },
  {
    flag: "--deploy <target>",
    values: "docker | vercel | none",
    defaultYes: "docker",
    guardrail: "Ignored gracefully if --server=none"
  },
  {
    flag: "--db <orm>",
    values: "drizzle | none",
    defaultYes: "drizzle",
    guardrail: "Auto-enabled if --db-dialect, --pg-provider, --neon-mode, or --auth set"
  },
  {
    flag: "--db-dialect <dialect>",
    values: "postgresql | sqlite",
    defaultYes: "postgresql",
    guardrail: "Auto-enables --db=drizzle; forced to postgresql if provider set"
  },
  {
    flag: "--pg-provider <provider>",
    values: "docker | neon",
    defaultYes: "docker",
    guardrail: "Auto-enables --db=drizzle --db-dialect=postgresql"
  },
  {
    flag: "--neon-mode <mode>",
    values: "serverless | pool",
    defaultYes: "serverless",
    guardrail: "Auto-enables --pg-provider=neon --db-dialect=postgresql --db=drizzle"
  },
  {
    flag: "--redis / --no-redis",
    values: "boolean",
    defaultYes: "false",
    guardrail: "Adds Redis service to root docker-compose.yml"
  },
  {
    flag: "--auth / --no-auth",
    values: "boolean",
    defaultYes: "false",
    guardrail: "Auto-enables --db=drizzle (postgresql) for Better Auth schemas"
  },
  {
    flag: "--agents / --no-agents",
    values: "boolean",
    defaultYes: "true",
    guardrail: "Generates root AGENTS.md"
  },
  {
    flag: "--docs / --no-docs",
    values: "boolean",
    defaultYes: "false",
    guardrail: "Generates workspace docs/"
  },
  {
    flag: "--docker-scripts / --no-docker-scripts",
    values: "boolean",
    defaultYes: "true (if Docker)",
    guardrail: "Only runs when Docker Postgres or Redis is active"
  },
  {
    flag: "--license <type>",
    values: "MIT | Apache-2.0 | GPL-3.0 | BSD-3-Clause | Unlicense | none",
    defaultYes: "none",
    guardrail: "Writes root LICENSE file"
  },
  {
    flag: "--skills / --no-skills",
    values: "boolean",
    defaultYes: "false",
    guardrail: "Installs curated skills.sh agent skills non-interactively"
  },
  {
    flag: "--no-install",
    values: "boolean",
    defaultYes: "false",
    guardrail: "Skips final pnpm install"
  }
];
function resolveFlagGuardrails(raw) {
  const adjustments = [];
  const warnings = [];
  const hasAnyMonorepoFlag = raw.yes || raw.name !== void 0 || raw.git !== void 0 || raw.hooks !== void 0 || raw.web !== void 0 || raw.tailwind !== void 0 || raw.shadcn !== void 0 || raw.shadcnPreset !== void 0 || raw.ui !== void 0 || raw.linter !== void 0 || raw.formatter !== void 0 || raw.server !== void 0 || raw.runtime !== void 0 || raw.deploy !== void 0 || raw.db !== void 0 || raw.dbDialect !== void 0 || raw.pgProvider !== void 0 || raw.neonMode !== void 0 || raw.redis !== void 0 || raw.auth !== void 0 || raw.agents !== void 0 || raw.docs !== void 0 || raw.dockerScripts !== void 0 || raw.license !== void 0 || raw.skills !== void 0 || raw.install === false;
  const isNonInteractive = hasAnyMonorepoFlag && !raw.react && !raw.next;
  const name = raw.name || (raw.react || raw.next ? "my-app" : "morax-workspace");
  let hooks = raw.hooks ?? "lefthook";
  let git = raw.git ?? true;
  if (raw.hooks && raw.hooks !== "none") {
    if (raw.git === false) {
      git = true;
      adjustments.push(
        `Enabled --git automatically because --hooks=${raw.hooks} requires an initialized Git repository.`
      );
    } else if (raw.git === void 0) {
      git = true;
      adjustments.push(`Enabled --git automatically for --hooks=${raw.hooks}.`);
    }
  } else if (raw.git === false && raw.hooks === void 0) {
    git = false;
    hooks = "none";
  }
  let web = raw.web ?? "nextjs";
  let shadcnPreset = (raw.shadcnPreset ?? "").trim();
  let shadcn = raw.shadcn ?? (shadcnPreset ? true : true);
  let ui = raw.ui ?? true;
  let tailwind = raw.tailwind ?? true;
  if (raw.web === void 0 && (raw.shadcn === true || raw.ui === true || Boolean(shadcnPreset))) {
    web = "nextjs";
    adjustments.push(
      "Selected --web=nextjs automatically for frontend UI options."
    );
  }
  if (web === "skip") {
    if (raw.shadcn === true || raw.ui === true || Boolean(shadcnPreset)) {
      warnings.push(
        "Skipped --shadcn / --ui because --web=skip has no frontend app."
      );
    }
    shadcn = false;
    shadcnPreset = "";
    ui = false;
    tailwind = false;
  } else if (web === "react") {
    if (shadcn && raw.tailwind === false) {
      tailwind = true;
      adjustments.push(
        "Enabled --tailwind automatically because --shadcn requires Tailwind CSS v4."
      );
    }
  }
  const linter = raw.linter ?? (web === "nextjs" ? "biome" : "oxlint");
  const formatter = raw.formatter ?? (linter === "biome" ? "biome" : "prettier");
  let server2 = raw.server ?? "hono";
  if (raw.server === void 0 && (raw.runtime !== void 0 || raw.deploy !== void 0)) {
    server2 = "hono";
    adjustments.push(
      "Selected --server=hono automatically because --runtime/--deploy requires a backend server."
    );
  }
  let runtime = raw.runtime ?? "node";
  let deploy = raw.deploy ?? "docker";
  if (server2 === "none") {
    if (raw.runtime !== void 0 || raw.deploy !== void 0 && raw.deploy !== "none") {
      warnings.push(
        "Ignored --runtime / --deploy because --server=none has no backend."
      );
    }
    runtime = "node";
    deploy = "none";
  }
  let db = raw.db ?? "drizzle";
  let dbDialect = raw.dbDialect;
  let pgProvider = raw.pgProvider;
  let neonMode = raw.neonMode;
  if (neonMode !== void 0) {
    if (raw.pgProvider === "docker" || raw.dbDialect === "sqlite" || raw.db === "none") {
      adjustments.push(
        "Resolved --db=drizzle --db-dialect=postgresql --pg-provider=neon automatically because --neon-mode was specified."
      );
    }
    pgProvider = "neon";
    dbDialect = "postgresql";
    db = "drizzle";
  } else if (pgProvider !== void 0) {
    if (raw.dbDialect === "sqlite" || raw.db === "none") {
      adjustments.push(
        `Resolved --db=drizzle --db-dialect=postgresql automatically because --pg-provider=${pgProvider} requires PostgreSQL.`
      );
    }
    dbDialect = "postgresql";
    db = "drizzle";
  } else if (dbDialect !== void 0 && db === "none") {
    db = "drizzle";
    adjustments.push(
      `Enabled --db=drizzle automatically because --db-dialect=${dbDialect} was specified.`
    );
  }
  let auth = raw.auth ?? false;
  if (auth && db === "none") {
    db = "drizzle";
    dbDialect = dbDialect ?? "postgresql";
    pgProvider = pgProvider ?? "docker";
    adjustments.push(
      "Enabled --db=drizzle (postgresql) automatically because --auth requires @packages/db."
    );
  }
  if (db === "drizzle") {
    dbDialect = dbDialect ?? "postgresql";
    if (dbDialect === "postgresql") {
      pgProvider = pgProvider ?? "docker";
      if (pgProvider === "neon") {
        neonMode = neonMode ?? "serverless";
      } else {
        neonMode = void 0;
      }
    } else {
      pgProvider = void 0;
      neonMode = void 0;
    }
  } else {
    dbDialect = void 0;
    pgProvider = void 0;
    neonMode = void 0;
    auth = false;
  }
  const redis = raw.redis ?? false;
  const isPostgresDocker = db === "drizzle" && dbDialect === "postgresql" && pgProvider === "docker";
  const hasDocker = isPostgresDocker || redis;
  let dockerScripts = raw.dockerScripts ?? hasDocker;
  if (raw.dockerScripts === true && !hasDocker) {
    dockerScripts = false;
    warnings.push(
      "Skipped --docker-scripts because neither Docker PostgreSQL nor Redis is enabled."
    );
  }
  const agents = raw.agents ?? true;
  const docs = raw.docs ?? false;
  const license = raw.license ?? "none";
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
      server: server2,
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
      install: raw.install
    },
    adjustments,
    warnings
  };
}

// src/launcher.ts
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
var MAX_OUTPUT_BYTES = 512 * 1024;
function isNodeExecutable(execPath, pathImpl) {
  return /^node(js|\d+)?(\.exe)?$/i.test(pathImpl.basename(execPath));
}
function quoteCmdArg(arg) {
  return `"${arg.replace(/"/g, '\\"')}"`;
}
function buildCmdCommand(bin, args) {
  const inner = [quoteCmdArg(bin), ...args.map(quoteCmdArg)].join(" ");
  return `"${inner}"`;
}
function formatCliCommand(args) {
  const formatted = args.map(
    (arg) => /[\s"&|<>^()%!]/.test(arg) ? quoteCmdArg(arg) : arg
  );
  return `npx create-morax@latest ${formatted.join(" ")}`;
}
function cleanCliOutput(raw) {
  const withoutAnsi = raw.replace(/\x1B\][^\x07\x1B]*(?:\x07|\x1B\\)/g, "").replace(/\x1B\[[0-9;?]*[ -/]*[@-~]/g, "").replace(/\x1B[@-_]/g, "");
  const normalizedLines = withoutAnsi.replace(/\r\n/g, "\n").split("\n").map((line) => {
    if (!line.includes("\r")) return line;
    const frames = line.split("\r").filter((segment) => segment.length > 0);
    return frames.length > 0 ? frames[frames.length - 1] : "";
  });
  return normalizedLines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
function appendBounded(current, chunk, limit) {
  const next = current + chunk;
  if (next.length <= limit) return next;
  return next.slice(next.length - limit);
}
function findNpxCliScript(execPath, env, pathImpl, existsSync, realpathSync) {
  const candidates = [];
  if (env.npm_execpath) {
    candidates.push(
      pathImpl.join(pathImpl.dirname(env.npm_execpath), "npx-cli.js")
    );
  }
  const execDirs = /* @__PURE__ */ new Set([pathImpl.dirname(execPath)]);
  try {
    execDirs.add(pathImpl.dirname(realpathSync(execPath)));
  } catch {
  }
  for (const dir of execDirs) {
    candidates.push(
      pathImpl.join(dir, "node_modules", "npm", "bin", "npx-cli.js"),
      pathImpl.resolve(
        dir,
        "..",
        "lib",
        "node_modules",
        "npm",
        "bin",
        "npx-cli.js"
      ),
      pathImpl.resolve(dir, "..", "node_modules", "npm", "bin", "npx-cli.js")
    );
  }
  return candidates.find((candidate) => existsSync(candidate));
}
function findNpxOnWindowsPath(env, existsSync) {
  const rawPath = env.PATH ?? env.Path ?? "";
  const dirs = rawPath.split(";").map((entry) => entry.trim().replace(/^"|"$/g, "")).filter(Boolean);
  for (const dir of dirs) {
    const exeCandidate = path.win32.join(dir, "npx.exe");
    if (existsSync(exeCandidate)) {
      return { kind: "exe", targetPath: exeCandidate };
    }
    for (const ext of [".cmd", ".bat"]) {
      const cmdCandidate = path.win32.join(dir, `npx${ext}`);
      if (existsSync(cmdCandidate)) {
        return { kind: "cmd", targetPath: cmdCandidate };
      }
    }
  }
  return void 0;
}
function resolveCliInvocation({
  localCliBin,
  cliArgs,
  platform = process.platform,
  execPath = process.execPath,
  env = process.env,
  existsSync = fs.existsSync,
  realpathSync = fs.realpathSync
}) {
  const pathImpl = platform === "win32" ? path.win32 : path.posix;
  if (localCliBin && existsSync(localCliBin)) {
    return {
      command: execPath,
      args: [localCliBin, ...cliArgs]
    };
  }
  const npxArgs = ["-y", "create-morax@latest", ...cliArgs];
  if (platform !== "win32") {
    return {
      command: "npx",
      args: npxArgs
    };
  }
  if (isNodeExecutable(execPath, pathImpl)) {
    const npxCli = findNpxCliScript(
      execPath,
      env,
      pathImpl,
      existsSync,
      realpathSync
    );
    if (npxCli) {
      return {
        command: execPath,
        args: [npxCli, ...npxArgs]
      };
    }
  }
  const pathMatch = findNpxOnWindowsPath(env, existsSync);
  if (pathMatch?.kind === "exe") {
    return {
      command: pathMatch.targetPath,
      args: npxArgs
    };
  }
  if (pathMatch?.kind === "cmd") {
    const cmdDir = path.win32.dirname(pathMatch.targetPath);
    const siblingNode = path.win32.join(cmdDir, "node.exe");
    const siblingNpxCli = path.win32.join(
      cmdDir,
      "node_modules",
      "npm",
      "bin",
      "npx-cli.js"
    );
    if (existsSync(siblingNode) && existsSync(siblingNpxCli)) {
      return {
        command: siblingNode,
        args: [siblingNpxCli, ...npxArgs]
      };
    }
  }
  const comspec = env.ComSpec || env.COMSPEC || "cmd.exe";
  const target = pathMatch?.targetPath ?? "npx.cmd";
  return {
    command: comspec,
    args: ["/d", "/s", "/c", buildCmdCommand(target, npxArgs)],
    windowsVerbatimArguments: true
  };
}
function runCliProcess({
  cwd,
  invocation,
  signal,
  onProgress,
  maxOutputBytes = MAX_OUTPUT_BYTES
}) {
  return new Promise((resolve, reject) => {
    const child = spawn(invocation.command, invocation.args, {
      cwd,
      windowsVerbatimArguments: invocation.windowsVerbatimArguments,
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        NO_COLOR: "1",
        FORCE_COLOR: "0"
      }
    });
    let rawStdout = "";
    let rawStderr = "";
    let settled = false;
    let lastProgressAt = 0;
    const emitProgress = (chunk) => {
      if (!onProgress) return;
      const now = Date.now();
      if (chunk && now - lastProgressAt < 1500) return;
      lastProgressAt = now;
      const cleaned = chunk ? cleanCliOutput(chunk) : "";
      const lastLine = cleaned.split("\n").map((line) => line.trim()).filter(Boolean).pop() || "Scaffolding monorepo workspace...";
      onProgress(lastLine);
    };
    const heartbeat = onProgress ? setInterval(() => {
      if (Date.now() - lastProgressAt >= 1e4) {
        emitProgress();
      }
    }, 1e4) : void 0;
    const cleanup = () => {
      if (heartbeat) clearInterval(heartbeat);
      signal?.removeEventListener("abort", onAbort);
    };
    const killTree = () => {
      if (process.platform === "win32" && child.pid) {
        spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], {
          stdio: "ignore"
        });
      } else {
        child.kill("SIGTERM");
      }
    };
    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      killTree();
      reject(new Error("Scaffolding cancelled by client"));
    };
    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener("abort", onAbort, { once: true });
    }
    child.stdout?.on("data", (data) => {
      const chunk = data.toString();
      rawStdout = appendBounded(rawStdout, chunk, maxOutputBytes);
      emitProgress(chunk);
    });
    child.stderr?.on("data", (data) => {
      const chunk = data.toString();
      rawStderr = appendBounded(rawStderr, chunk, maxOutputBytes);
      emitProgress(chunk);
    });
    child.on("error", (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    });
    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      cleanup();
      const stdout = cleanCliOutput(rawStdout);
      const stderr = cleanCliOutput(rawStderr);
      if (code === 0) {
        resolve({ stdout, stderr });
        return;
      }
      const details = [
        `create-morax exited with code ${code ?? "unknown"}`,
        stderr,
        stdout
      ].filter(Boolean).join("\n");
      reject(new Error(details));
    });
  });
}

// src/index.ts
function getServerDir() {
  const entry = fileURLToPath(import.meta.url);
  try {
    return path2.dirname(fs2.realpathSync(entry));
  } catch {
    return path2.dirname(entry);
  }
}
function getPackageVersion(serverDir2) {
  try {
    const pkgPath = path2.resolve(serverDir2, "../package.json");
    const pkg = JSON.parse(fs2.readFileSync(pkgPath, "utf8"));
    return pkg.version || "1.0.1";
  } catch {
    return "1.0.1";
  }
}
var scaffoldOptionsSchema = z.object({
  name: z.string().min(1).optional().describe("Workspace directory name"),
  git: z.boolean().optional().describe("Initialize local Git repository"),
  hooks: z.enum(["lefthook", "husky", "none"]).optional().describe("Git hooks manager (auto-enables git if not none)"),
  web: z.enum(["nextjs", "react", "skip"]).optional().describe("Frontend framework in apps/web"),
  tailwind: z.boolean().optional().describe(
    "Install Tailwind CSS v4 (auto-enabled for Vite React when shadcn is true)"
  ),
  shadcn: z.boolean().optional().describe("Initialize shadcn UI in apps/web"),
  shadcnPreset: z.string().optional().describe(
    'Optional shadcn preset code (auto-enables shadcn; defaults web to nextjs if omitted, works with web="react" too)'
  ),
  ui: z.boolean().optional().describe("Create shared @packages/ui library"),
  linter: z.enum(["biome", "oxlint", "none"]).optional(),
  formatter: z.enum(["prettier", "biome", "none"]).optional(),
  server: z.enum(["hono", "express", "none"]).optional(),
  runtime: z.enum(["node", "bun"]).optional(),
  deploy: z.enum(["docker", "vercel", "none"]).optional(),
  db: z.enum(["drizzle", "none"]).optional(),
  dbDialect: z.enum(["postgresql", "sqlite"]).optional(),
  pgProvider: z.enum(["docker", "neon"]).optional(),
  neonMode: z.enum(["serverless", "pool"]).optional(),
  redis: z.boolean().optional(),
  auth: z.boolean().optional().describe(
    "Setup @packages/auth Better Auth (auto-enables drizzle + postgresql)"
  ),
  agents: z.boolean().optional().describe("Generate root AGENTS.md"),
  docs: z.boolean().optional().describe("Generate workspace docs/"),
  dockerScripts: z.boolean().optional(),
  license: z.enum(["MIT", "Apache-2.0", "GPL-3.0", "BSD-3-Clause", "Unlicense", "none"]).optional(),
  skills: z.boolean().optional().describe("Install curated skills.sh agent skills"),
  install: z.boolean().optional().describe("Run final pnpm install (default true)")
});
function toRawFlags(input) {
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
    install: input.install ?? true
  };
}
function buildCliArgs(cfg) {
  const args = [
    cfg.name,
    "--yes",
    cfg.git ? "--git" : "--no-git",
    "--hooks",
    cfg.hooks,
    "--web",
    cfg.web,
    cfg.tailwind ? "--tailwind" : "--no-tailwind",
    cfg.shadcn ? "--shadcn" : "--no-shadcn",
    cfg.ui ? "--ui" : "--no-ui",
    "--linter",
    cfg.linter,
    "--formatter",
    cfg.formatter,
    "--server",
    cfg.server,
    "--runtime",
    cfg.runtime,
    "--deploy",
    cfg.deploy,
    "--db",
    cfg.db,
    cfg.redis ? "--redis" : "--no-redis",
    cfg.auth ? "--auth" : "--no-auth",
    cfg.agents ? "--agents" : "--no-agents",
    cfg.docs ? "--docs" : "--no-docs",
    cfg.dockerScripts ? "--docker-scripts" : "--no-docker-scripts",
    "--license",
    cfg.license,
    cfg.skills ? "--skills" : "--no-skills"
  ];
  if (cfg.shadcnPreset) {
    args.push("--shadcn-preset", cfg.shadcnPreset);
  }
  if (cfg.db === "drizzle" && cfg.dbDialect) {
    args.push("--db-dialect", cfg.dbDialect);
    if (cfg.pgProvider) {
      args.push("--pg-provider", cfg.pgProvider);
    }
    if (cfg.neonMode) {
      args.push("--neon-mode", cfg.neonMode);
    }
  }
  if (!cfg.install) {
    args.push("--no-install");
  }
  return args;
}
var serverDir = getServerDir();
var server = new McpServer({
  name: "morax-mcp",
  version: getPackageVersion(serverDir)
});
server.registerTool(
  "list_morax_options",
  {
    title: "List Morax Options",
    description: "Returns all supported create-morax CLI flags, defaults under --yes, and self-healing guardrail rules.",
    inputSchema: {},
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  async () => {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              validMonorepoPermutations: 4560192,
              flags: FLAG_SCHEMA
            },
            null,
            2
          )
        }
      ]
    };
  }
);
server.registerTool(
  "resolve_morax_flags",
  {
    title: "Resolve Morax Flags",
    description: "Dry-run Morax flag guardrail resolver. Normalizes partial or dependent options and returns the exact non-interactive CLI command.",
    inputSchema: scaffoldOptionsSchema.shape,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  async (input) => {
    const resolved = resolveFlagGuardrails(toRawFlags(input));
    const args = buildCliArgs(resolved.config);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              resolvedConfig: resolved.config,
              adjustments: resolved.adjustments,
              warnings: resolved.warnings,
              cliCommand: formatCliCommand(args)
            },
            null,
            2
          )
        }
      ]
    };
  }
);
server.registerTool(
  "scaffold_monorepo",
  {
    title: "Scaffold Morax Monorepo",
    description: "Executes create-morax non-interactively in the given target directory with automatic flag guardrails.",
    inputSchema: {
      cwd: z.string().min(1).describe(
        "Parent directory where the new monorepo folder will be created (created automatically if missing)"
      ),
      ...scaffoldOptionsSchema.shape
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  async ({ cwd, ...input }, extra) => {
    const resolved = resolveFlagGuardrails(toRawFlags(input));
    const args = buildCliArgs(resolved.config);
    let targetCwd = path2.resolve(cwd);
    if (fs2.existsSync(targetCwd)) {
      if (!fs2.statSync(targetCwd).isDirectory()) {
        throw new Error(`Target cwd is not a directory: ${targetCwd}`);
      }
    } else {
      fs2.mkdirSync(targetCwd, { recursive: true });
    }
    try {
      targetCwd = fs2.realpathSync.native(targetCwd);
    } catch {
      targetCwd = fs2.realpathSync(targetCwd);
    }
    const projectPath = path2.join(targetCwd, resolved.config.name);
    if (fs2.existsSync(projectPath)) {
      const stat = fs2.statSync(projectPath);
      if (!stat.isDirectory() || fs2.readdirSync(projectPath).length > 0) {
        throw new Error(
          `Target directory "${projectPath}" already exists and is not empty. Choose a different workspace name or empty the directory.`
        );
      }
    }
    const localCliBin = path2.resolve(serverDir, "../../cli/dist/index.js");
    const invocation = resolveCliInvocation({
      localCliBin,
      cliArgs: args
    });
    const progressToken = extra?._meta?.progressToken;
    let step = 0;
    const { stdout, stderr } = await runCliProcess({
      cwd: targetCwd,
      invocation,
      signal: extra?.signal,
      onProgress: progressToken !== void 0 ? (message) => {
        step += 1;
        void extra.sendNotification({
          method: "notifications/progress",
          params: {
            progressToken,
            progress: step,
            message
          }
        }).catch(() => {
        });
      } : void 0
    });
    const nextSteps = [
      ...resolved.config.agents ? [`Read ${path2.join(projectPath, "AGENTS.md")} before editing files.`] : [],
      `cd ${projectPath}`,
      ...resolved.config.install ? [] : ["pnpm install"],
      "pnpm dev"
    ];
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              projectPath,
              cliCommand: formatCliCommand(args),
              resolvedConfig: resolved.config,
              adjustments: resolved.adjustments,
              warnings: resolved.warnings,
              nextSteps,
              stdout,
              stderr
            },
            null,
            2
          )
        }
      ]
    };
  }
);
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
main().catch((err) => {
  console.error("Morax MCP Server error:", err);
  process.exit(1);
});
//# sourceMappingURL=index.js.map