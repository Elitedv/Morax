import fsPromises from 'fs/promises';
import path from 'path';
import type { ServerRuntime } from '../../types.js';

export async function setupExpressVercel(
  serverDir: string,
  _runtime: ServerRuntime,
) {
  const vercelConfig = {
    version: 2,
    builds: [
      {
        src: 'src/index.ts',
        use: '@vercel/node',
      },
    ],
    routes: [
      {
        src: '/(.*)',
        dest: 'src/index.ts',
      },
    ],
  };

  await fsPromises.writeFile(
    path.join(serverDir, 'vercel.json'),
    JSON.stringify(vercelConfig, null, 2),
    'utf8',
  );

  // Wrap app.listen(...) in if (!process.env.VERCEL) for Vercel serverless
  const indexTsPath = path.join(serverDir, 'src', 'index.ts');
  try {
    const content = await fsPromises.readFile(indexTsPath, 'utf8');
    if (!content.includes('process.env.VERCEL')) {
      const updated = content.replace(
        /(app\.listen\([\s\S]*?\}\);)/,
        'if (!process.env.VERCEL) {\n  $1\n}',
      );
      if (updated !== content) {
        await fsPromises.writeFile(indexTsPath, updated, 'utf8');
      }
    }
  } catch {}
}
