import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export interface CliInvocation {
  command: string;
  args: string[];
  windowsVerbatimArguments?: boolean;
}

export interface ResolveInvocationOptions {
  localCliBin?: string;
  cliArgs: string[];
  platform?: NodeJS.Platform;
  execPath?: string;
  env?: NodeJS.ProcessEnv;
  existsSync?: (targetPath: string) => boolean;
  realpathSync?: (targetPath: string) => string;
}

export interface RunCliProcessOptions {
  cwd: string;
  invocation: CliInvocation;
  signal?: AbortSignal;
  onProgress?: (message: string) => void;
  maxOutputBytes?: number;
}

export interface RunCliProcessResult {
  stdout: string;
  stderr: string;
}

const MAX_OUTPUT_BYTES = 512 * 1024;

function isNodeExecutable(
  execPath: string,
  pathImpl: path.PlatformPath,
): boolean {
  return /^node(js|\d+)?(\.exe)?$/i.test(pathImpl.basename(execPath));
}

export function quoteCmdArg(arg: string): string {
  return `"${arg.replace(/"/g, '\\"')}"`;
}

export function buildCmdCommand(bin: string, args: string[]): string {
  const inner = [quoteCmdArg(bin), ...args.map(quoteCmdArg)].join(' ');
  return `"${inner}"`;
}

export function formatCliCommand(args: string[]): string {
  const formatted = args.map((arg) =>
    /[\s"&|<>^()%!]/.test(arg) ? quoteCmdArg(arg) : arg,
  );
  return `npx create-morax@latest ${formatted.join(' ')}`;
}

export function cleanCliOutput(raw: string): string {
  const withoutAnsi = raw
    .replace(/\x1B\][^\x07\x1B]*(?:\x07|\x1B\\)/g, '')
    .replace(/\x1B\[[0-9;?]*[ -/]*[@-~]/g, '')
    .replace(/\x1B[@-_]/g, '');

  const normalizedLines = withoutAnsi
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      if (!line.includes('\r')) return line;
      const frames = line.split('\r').filter((segment) => segment.length > 0);
      return frames.length > 0 ? frames[frames.length - 1] : '';
    });

  return normalizedLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function appendBounded(current: string, chunk: string, limit: number): string {
  const next = current + chunk;
  if (next.length <= limit) return next;
  return next.slice(next.length - limit);
}

function findNpxCliScript(
  execPath: string,
  env: NodeJS.ProcessEnv,
  pathImpl: path.PlatformPath,
  existsSync: (targetPath: string) => boolean,
  realpathSync: (targetPath: string) => string,
): string | undefined {
  const candidates: string[] = [];

  if (env.npm_execpath) {
    candidates.push(
      pathImpl.join(pathImpl.dirname(env.npm_execpath), 'npx-cli.js'),
    );
  }

  const execDirs = new Set<string>([pathImpl.dirname(execPath)]);
  try {
    execDirs.add(pathImpl.dirname(realpathSync(execPath)));
  } catch {
    // Ignore symlink resolution errors and rely on direct execPath directory.
  }

  for (const dir of execDirs) {
    candidates.push(
      pathImpl.join(dir, 'node_modules', 'npm', 'bin', 'npx-cli.js'),
      pathImpl.resolve(
        dir,
        '..',
        'lib',
        'node_modules',
        'npm',
        'bin',
        'npx-cli.js',
      ),
      pathImpl.resolve(dir, '..', 'node_modules', 'npm', 'bin', 'npx-cli.js'),
    );
  }

  return candidates.find((candidate) => existsSync(candidate));
}

function findNpxOnWindowsPath(
  env: NodeJS.ProcessEnv,
  existsSync: (targetPath: string) => boolean,
): { kind: 'exe' | 'cmd'; targetPath: string } | undefined {
  const rawPath = env.PATH ?? env.Path ?? '';
  const dirs = rawPath
    .split(';')
    .map((entry) => entry.trim().replace(/^"|"$/g, ''))
    .filter(Boolean);

  for (const dir of dirs) {
    const exeCandidate = path.win32.join(dir, 'npx.exe');
    if (existsSync(exeCandidate)) {
      return { kind: 'exe', targetPath: exeCandidate };
    }
    for (const ext of ['.cmd', '.bat']) {
      const cmdCandidate = path.win32.join(dir, `npx${ext}`);
      if (existsSync(cmdCandidate)) {
        return { kind: 'cmd', targetPath: cmdCandidate };
      }
    }
  }

  return undefined;
}

/**
 * Resolves the command and arguments needed to execute `create-morax`,
 * avoiding Windows `spawn npx ENOENT` / Node CVE-2024-27980 `EINVAL` issues.
 */
export function resolveCliInvocation({
  localCliBin,
  cliArgs,
  platform = process.platform,
  execPath = process.execPath,
  env = process.env,
  existsSync = fs.existsSync,
  realpathSync = fs.realpathSync,
}: ResolveInvocationOptions): CliInvocation {
  const pathImpl = platform === 'win32' ? path.win32 : path.posix;

  if (localCliBin && existsSync(localCliBin)) {
    return {
      command: execPath,
      args: [localCliBin, ...cliArgs],
    };
  }

  const npxArgs = ['-y', 'create-morax@latest', ...cliArgs];

  if (platform !== 'win32') {
    return {
      command: 'npx',
      args: npxArgs,
    };
  }

  if (isNodeExecutable(execPath, pathImpl)) {
    const npxCli = findNpxCliScript(
      execPath,
      env,
      pathImpl,
      existsSync,
      realpathSync,
    );
    if (npxCli) {
      return {
        command: execPath,
        args: [npxCli, ...npxArgs],
      };
    }
  }

  const pathMatch = findNpxOnWindowsPath(env, existsSync);
  if (pathMatch?.kind === 'exe') {
    return {
      command: pathMatch.targetPath,
      args: npxArgs,
    };
  }

  if (pathMatch?.kind === 'cmd') {
    const cmdDir = path.win32.dirname(pathMatch.targetPath);
    const siblingNode = path.win32.join(cmdDir, 'node.exe');
    const siblingNpxCli = path.win32.join(
      cmdDir,
      'node_modules',
      'npm',
      'bin',
      'npx-cli.js',
    );
    if (existsSync(siblingNode) && existsSync(siblingNpxCli)) {
      return {
        command: siblingNode,
        args: [siblingNpxCli, ...npxArgs],
      };
    }
  }

  const comspec = env.ComSpec || env.COMSPEC || 'cmd.exe';
  const target = pathMatch?.targetPath ?? 'npx.cmd';
  return {
    command: comspec,
    args: ['/d', '/s', '/c', buildCmdCommand(target, npxArgs)],
    windowsVerbatimArguments: true,
  };
}

/**
 * Spawns the resolved CLI process with stdin closed, ANSI output cleanup,
 * cancellation handling, and streaming progress updates for MCP clients.
 */
export function runCliProcess({
  cwd,
  invocation,
  signal,
  onProgress,
  maxOutputBytes = MAX_OUTPUT_BYTES,
}: RunCliProcessOptions): Promise<RunCliProcessResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(invocation.command, invocation.args, {
      cwd,
      windowsVerbatimArguments: invocation.windowsVerbatimArguments,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        NO_COLOR: '1',
        FORCE_COLOR: '0',
      },
    });

    let rawStdout = '';
    let rawStderr = '';
    let settled = false;
    let lastProgressAt = 0;

    const emitProgress = (chunk?: string) => {
      if (!onProgress) return;
      const now = Date.now();
      if (chunk && now - lastProgressAt < 1500) return;
      lastProgressAt = now;
      const cleaned = chunk ? cleanCliOutput(chunk) : '';
      const lastLine =
        cleaned
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .pop() || 'Scaffolding monorepo workspace...';
      onProgress(lastLine);
    };

    const heartbeat = onProgress
      ? setInterval(() => {
          if (Date.now() - lastProgressAt >= 10_000) {
            emitProgress();
          }
        }, 10_000)
      : undefined;

    const cleanup = () => {
      if (heartbeat) clearInterval(heartbeat);
      signal?.removeEventListener('abort', onAbort);
    };

    const killTree = () => {
      if (process.platform === 'win32' && child.pid) {
        spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], {
          stdio: 'ignore',
        });
      } else {
        child.kill('SIGTERM');
      }
    };

    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      killTree();
      reject(new Error('Scaffolding cancelled by client'));
    };

    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }

    child.stdout?.on('data', (data: Buffer | string) => {
      const chunk = data.toString();
      rawStdout = appendBounded(rawStdout, chunk, maxOutputBytes);
      emitProgress(chunk);
    });

    child.stderr?.on('data', (data: Buffer | string) => {
      const chunk = data.toString();
      rawStderr = appendBounded(rawStderr, chunk, maxOutputBytes);
      emitProgress(chunk);
    });

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    });

    child.on('close', (code) => {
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
        `create-morax exited with code ${code ?? 'unknown'}`,
        stderr,
        stdout,
      ]
        .filter(Boolean)
        .join('\n');
      reject(new Error(details));
    });
  });
}
