import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCliFlags, resolveFlagGuardrails } from './flags.js';

test('no flags preserves interactive mode', () => {
  const raw = parseCliFlags([]);
  const res = resolveFlagGuardrails(raw);
  assert.equal(res.isNonInteractive, false);
});

test('--hooks husky with --no-git auto-enables git', () => {
  const raw = parseCliFlags(['my-repo', '--hooks', 'husky', '--no-git']);
  const res = resolveFlagGuardrails(raw);

  assert.equal(res.isNonInteractive, true);
  assert.equal(res.config.name, 'my-repo');
  assert.equal(res.config.hooks, 'husky');
  assert.equal(res.config.git, true);
  assert.ok(
    res.adjustments.some(
      (msg) => msg.includes('--git') && msg.includes('husky'),
    ),
  );
});

test('--auth with --db none auto-enables drizzle + postgresql', () => {
  const raw = parseCliFlags(['--yes', '--db', 'none', '--auth']);
  const res = resolveFlagGuardrails(raw);

  assert.equal(res.config.auth, true);
  assert.equal(res.config.db, 'drizzle');
  assert.equal(res.config.dbDialect, 'postgresql');
  assert.equal(res.config.pgProvider, 'docker');
  assert.ok(res.adjustments.some((msg) => msg.includes('--auth')));
});

test('--neon-mode pool auto-enables neon + postgresql + drizzle', () => {
  const raw = parseCliFlags(['--neon-mode', 'pool', '--db', 'none']);
  const res = resolveFlagGuardrails(raw);

  assert.equal(res.config.db, 'drizzle');
  assert.equal(res.config.dbDialect, 'postgresql');
  assert.equal(res.config.pgProvider, 'neon');
  assert.equal(res.config.neonMode, 'pool');
});

test('--web skip gracefully disables --shadcn and --ui without failing', () => {
  const raw = parseCliFlags(['--web', 'skip', '--shadcn', '--ui']);
  const res = resolveFlagGuardrails(raw);

  assert.equal(res.config.web, 'skip');
  assert.equal(res.config.shadcn, false);
  assert.equal(res.config.ui, false);
  assert.ok(res.warnings.some((w) => w.includes('--web=skip')));
});

test('--shadcn without --web auto-selects nextjs', () => {
  const raw = parseCliFlags(['--shadcn-preset', '123456']);
  const res = resolveFlagGuardrails(raw);

  assert.equal(res.config.web, 'nextjs');
  assert.equal(res.config.shadcn, true);
  assert.equal(res.config.shadcnPreset, '123456');
});

test('--web react with --shadcn-preset and --no-tailwind keeps react and auto-enables tailwind', () => {
  const raw = parseCliFlags([
    '--web',
    'react',
    '--shadcn-preset',
    '123456',
    '--no-tailwind',
  ]);
  const res = resolveFlagGuardrails(raw);

  assert.equal(res.config.web, 'react');
  assert.equal(res.config.shadcn, true);
  assert.equal(res.config.tailwind, true);
  assert.equal(res.config.shadcnPreset, '123456');
});

test('--runtime bun without --server auto-selects hono', () => {
  const raw = parseCliFlags(['--runtime', 'bun']);
  const res = resolveFlagGuardrails(raw);

  assert.equal(res.config.server, 'hono');
  assert.equal(res.config.runtime, 'bun');
});

test('--server none ignores --runtime and --deploy gracefully', () => {
  const raw = parseCliFlags([
    '--server',
    'none',
    '--runtime',
    'bun',
    '--deploy',
    'vercel',
  ]);
  const res = resolveFlagGuardrails(raw);

  assert.equal(res.config.server, 'none');
  assert.equal(res.config.deploy, 'none');
  assert.ok(res.warnings.some((w) => w.includes('--server=none')));
});

test('--docker-scripts without docker warns and skips gracefully', () => {
  const raw = parseCliFlags([
    '--yes',
    '--db',
    'none',
    '--no-redis',
    '--docker-scripts',
  ]);
  const res = resolveFlagGuardrails(raw);

  assert.equal(res.config.dockerScripts, false);
  assert.ok(res.warnings.some((w) => w.includes('--docker-scripts')));
});
