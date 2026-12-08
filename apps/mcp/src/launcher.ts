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
