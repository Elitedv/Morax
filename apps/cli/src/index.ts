// Suppress Node.js runtime deprecation warnings (e.g. DEP0190)
process.env.NODE_OPTIONS =
  `${process.env.NODE_OPTIONS || ''} --no-deprecation`.trim();
process.env.NODE_NO_WARNINGS = '1';

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pc from 'picocolors';
import {
  formatCliHelp,
  parseCliFlags,
  resolveFlagGuardrails,
} from './core/flags.js';
import { runWorkspaceScaffolder } from './core/runner.js';

function getCliVersion(): string {
  try {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const pkgPath = path.resolve(dir, '../package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    return pkg.version || '0.0.0';
  } catch {
    return '0.0.0';
  }
}

async function main() {
  const raw = parseCliFlags(process.argv.slice(2));

  if (raw.help) {
    console.log(formatCliHelp());
    return;
  }

  if (raw.version) {
    console.log(getCliVersion());
    return;
  }

  const flags = resolveFlagGuardrails(raw);

  await runWorkspaceScaffolder({
    react: raw.react,
    next: raw.next,
    flags,
  });
}

main().catch((err) => {
  console.error(pc.red('Fatal Error during execution:'), err);
  process.exit(1);
});
