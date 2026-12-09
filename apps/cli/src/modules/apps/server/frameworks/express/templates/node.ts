import type { ServerRuntime } from '../../../types.js';

export function renderExpressTemplate(
  hasDb: boolean,
  runtime: ServerRuntime = 'node',
): string {
  const runtimeLabel = runtime === 'bun' ? 'Bun' : 'Node.js';
  const dbImport = hasDb ? ["import { db, users } from '@packages/db';"] : [];
  const userRoute = hasDb
    ? [
        '// Example endpoint querying shared database package (Drizzle ORM)',
        "app.get('/api/v1/user', async (req, res) => {",
        '  try {',
        '    const allUsers = await db.select().from(users);',
        '    res.json({ users: allUsers });',
        '  } catch (error: unknown) {',
        "    const message = error instanceof Error ? error.message : 'Internal server error';",
        '    res.status(500).json({ error: message });',
        '  }',
        '});',
      ]
    : [
        '// Example user endpoint',
        "app.get('/api/v1/user', (req, res) => {",
        '  res.json({',
        "    user: { id: '1', name: 'Demo User', email: 'demo@morax.dev' },",
        '  });',
        '});',
      ];

  return [
    "import express from 'express';",
    "import cors from 'cors';",
    ...dbImport,
    '',
    'const app = express();',
    'if (!process.env.PORT) {',
    "  throw new Error('Missing required environment variable: PORT');",
    '}',
    'const port = Number(process.env.PORT);',
    '',
    '// Enable CORS and parsing of JSON request bodies',
    'app.use(cors());',
    'app.use(express.json());',
    '',
    '// Root route',
    "app.get('/', (req, res) => {",
    '  res.json({',
    `    message: 'Welcome to the Morax Express API (${runtimeLabel})!',`,
    "    status: 'healthy',",
    '  });',
    '});',
    '',
    '// Health check route',
    "app.get('/health', (req, res) => {",
    '  res.json({',
    "    status: 'ok',",
    '    timestamp: new Date().toISOString(),',
    '  });',
    '});',
    '',
    ...userRoute,
    '',
    'app.listen(port, () => {',
    '  console.log(`🚀 Express server running on http://localhost:${port}`);',
    '});',
    '',
    'export default app;',
    '',
  ].join('\n');
}
