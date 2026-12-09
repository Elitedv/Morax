import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCmdCommand,
  cleanCliOutput,
  formatCliCommand,
  resolveCliInvocation,
} from './launcher.js';

test('uses local monorepo CLI when dist/index.js exists', () => {
  const localCliBin = 'C:\\repo\\apps\\cli\\dist\\index.js';
  const result = resolveCliInvocation({
    localCliBin,
    cliArgs: ['my-app', '--yes'],
    platform: 'win32',
    execPath: 'C:\\Program Files\\nodejs\\node.exe',
    existsSync: (p) => p === localCliBin,
  });

  assert.deepEqual(result, {
    command: 'C:\\Program Files\\nodejs\\node.exe',
    args: [localCliBin, 'my-app', '--yes'],
  });
});

test('uses npx-cli.js via node.exe on Windows when available next to npm_execpath', () => {
  const npmExec =
    'C:\\Users\\runak\\AppData\\Local\\Author Software\\nvm\\installs\\v26.8.2\\node_modules\\npm\\bin\\npm-cli.js';
  const npxCli =
    'C:\\Users\\runak\\AppData\\Local\\Author Software\\nvm\\installs\\v26.8.2\\node_modules\\npm\\bin\\npx-cli.js';
  const nodeExe =
    'C:\\Users\\runak\\AppData\\Local\\Author Software\\nvm\\.nodejs\\node.exe';

  const result = resolveCliInvocation({
    localCliBin: 'C:\\missing\\cli\\dist\\index.js',
    cliArgs: ['my-app', '--yes'],
    platform: 'win32',
    execPath: nodeExe,
    env: { npm_execpath: npmExec },
    existsSync: (p) => p === npxCli,
  });

  assert.deepEqual(result, {
    command: nodeExe,
    args: [npxCli, '-y', 'create-morax@latest', 'my-app', '--yes'],
  });
});

test('uses npx-cli.js next to node.exe on Windows when npm_execpath is unset', () => {
  const nodeExe = 'C:\\Program Files\\nodejs\\node.exe';
  const npxCli =
    'C:\\Program Files\\nodejs\\node_modules\\npm\\bin\\npx-cli.js';

  const result = resolveCliInvocation({
    cliArgs: ['my-app', '--yes'],
    platform: 'win32',
    execPath: nodeExe,
    env: {},
    existsSync: (p) => p === npxCli,
    realpathSync: (p) => p,
  });

  assert.deepEqual(result, {
    command: nodeExe,
    args: [npxCli, '-y', 'create-morax@latest', 'my-app', '--yes'],
  });
});

test('uses npx.exe directly on Windows when found on PATH (e.g. Volta)', () => {
  const npxExe = 'C:\\Users\\dev\\.volta\\bin\\npx.exe';

  const result = resolveCliInvocation({
    cliArgs: ['my-app', '--yes'],
    platform: 'win32',
    execPath: 'C:\\other\\bun.exe',
    env: { PATH: 'C:\\Windows\\System32;C:\\Users\\dev\\.volta\\bin' },
    existsSync: (p) => p === npxExe,
    realpathSync: (p) => p,
  });

  assert.deepEqual(result, {
    command: npxExe,
    args: ['-y', 'create-morax@latest', 'my-app', '--yes'],
  });
});

test('uses cmd.exe /d /s /c fallback when only npx.cmd exists on Windows PATH', () => {
  const npxCmd = 'C:\\npm-global\\npx.cmd';
  const cliArgs = [
    'my-app',
    '--yes',
    '--shadcn-preset',
    'https://ui.shadcn.com/init?base=radix&style=nova',
  ];

  const result = resolveCliInvocation({
    cliArgs,
    platform: 'win32',
    execPath: 'C:\\other\\bun.exe',
    env: {
      ComSpec: 'C:\\Windows\\System32\\cmd.exe',
      PATH: 'C:\\npm-global',
    },
    existsSync: (p) => p === npxCmd,
    realpathSync: (p) => p,
  });

  assert.equal(result.command, 'C:\\Windows\\System32\\cmd.exe');
  assert.equal(result.windowsVerbatimArguments, true);
  assert.deepEqual(result.args, [
    '/d',
    '/s',
    '/c',
    buildCmdCommand(npxCmd, ['-y', 'create-morax@latest', ...cliArgs]),
  ]);
});

test('uses direct npx on POSIX platforms when local CLI is absent', () => {
  const result = resolveCliInvocation({
    localCliBin: '/missing/cli/dist/index.js',
    cliArgs: ['my-app', '--yes'],
    platform: 'linux',
    execPath: '/usr/local/bin/node',
    existsSync: () => false,
  });

  assert.deepEqual(result, {
    command: 'npx',
    args: ['-y', 'create-morax@latest', 'my-app', '--yes'],
  });
});

test('cleanCliOutput strips ANSI codes and spinner carriage returns', () => {
  const dirty =
    '\x1B[36m- Preflight checks.\x1B[39m\r\x1B[32m✔ Preflight checks.\x1B[39m\n\n\nDone';
  assert.equal(cleanCliOutput(dirty), '✔ Preflight checks.\n\nDone');
});

test('formatCliCommand quotes arguments with shell metacharacters or spaces', () => {
  assert.equal(
    formatCliCommand([
      'my app',
      '--yes',
      '--shadcn-preset',
      'https://ui.shadcn.com/init?a=1&b=2',
    ]),
    'npx create-morax@latest "my app" --yes --shadcn-preset "https://ui.shadcn.com/init?a=1&b=2"',
  );
});
