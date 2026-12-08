import fsPromises from 'fs/promises';
import path from 'path';
import type { ServerRuntime } from '../../types.js';

export async function setupHonoVercel(
  serverDir: string,
  runtime: ServerRuntime,
) {
  const vercelConfig: Record<string, string> = {
    $schema: 'https://openapi.vercel.sh/vercel.json',
  };

  if (runtime === 'bun') {
    vercelConfig.bunVersion = '1.x';
  }

  await fsPromises.writeFile(
    path.join(serverDir, 'vercel.json'),
    JSON.stringify(vercelConfig, null, 2),
    'utf8',
  );

  // For Node runtime, prevent serve() from binding a port inside Vercel serverless functions
  if (runtime === 'node') {
    const indexTsPath = path.join(serverDir, 'src', 'index.ts');
    try {
      const content = await fsPromises.readFile(indexTsPath, 'utf8');
      if (!content.includes('process.env.VERCEL')) {
        const updated = content.replace(
          /(serve\([\s\S]*?\n\);)/,
          'if (!process.env.VERCEL) {\n  $1\n}',
        );
        if (updated !== content) {
          await fsPromises.writeFile(indexTsPath, updated, 'utf8');
        }
      }
    } catch {}
  }
}
