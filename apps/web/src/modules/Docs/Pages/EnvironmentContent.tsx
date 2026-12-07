'use client';

import React from 'react';
import DocsCodeBlock from '../components/DocsCodeBlock';

export const ENV_TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'per-app-files', label: 'Per-App & Package .env Files' },
  { id: 'strict-validation', label: 'Strict Fail-Fast Validation' },
  { id: 'client-vs-server', label: 'Server vs. Client Safety' },
];

export const EnvironmentContent = () => {
  return (
    <div className="space-y-12">
      {/* Overview */}
      <section id="overview" className="space-y-4">
        <h2 className="text-2xl font-semibold text-white tracking-tight">
          Environment Management
        </h2>
        <p className="text-zinc-300 text-sm leading-relaxed">
          Morax keeps environment configuration deployment-native: each
          deployable app and stateful package manages its own{' '}
          <code className="text-orange-400 font-mono text-xs bg-zinc-900 px-1.5 py-0.5 border border-zinc-800">
            .env
          </code>
          ,{' '}
          <code className="text-orange-400 font-mono text-xs bg-zinc-900 px-1.5 py-0.5 border border-zinc-800">
            .env.example
          </code>
          , and{' '}
          <code className="text-orange-400 font-mono text-xs bg-zinc-900 px-1.5 py-0.5 border border-zinc-800">
            .env.production
          </code>{' '}
          files instead of coupling all apps to a single root schema.
        </p>
      </section>

      {/* Per-App & Package .env Files */}
      <section
        id="per-app-files"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-semibold text-white tracking-tight">
          Per-App &amp; Package .env Files
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Every workspace only stores and reads the variables it actually needs,
          so deploying{' '}
          <code className="text-orange-400 font-mono text-xs">apps/web</code> to
          Vercel or Cloudflare never requires backend or Docker secrets:
        </p>

        <DocsCodeBlock
          code={`apps/server/.env              # PORT=4000, DATABASE_URL, BETTER_AUTH_SECRET, ...
apps/server/.env.production   # Production server variables (gitignored)
apps/web/.env                 # NEXT_PUBLIC_API_URL / VITE_API_URL
packages/db/.env              # DATABASE_URL / DB_FILE_NAME for Drizzle Kit
packages/auth/.env            # BETTER_AUTH_SECRET, BETTER_AUTH_URL, CLIENT_URL
docker/.env                   # POSTGRES_*, REDIS_PORT for Docker Compose`}
          language="bash"
          title="Workspace .env Layout"
        />
      </section>

      {/* Strict Fail-Fast Validation */}
      <section
        id="strict-validation"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-semibold text-white tracking-tight">
          Strict Fail-Fast Validation
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Required variables never use silent fallback defaults (like{' '}
          <code className="text-orange-400 font-mono text-xs">
            process.env.API_KEY || &apos;default&apos;
          </code>
          ). Missing variables throw immediately at startup:
        </p>

        <DocsCodeBlock
          code={`const apiKey = process.env.API_KEY;
if (!apiKey) {
  throw new Error('Missing required environment variable: API_KEY');
}`}
          language="typescript"
          title="Fail-Fast Pattern"
        />
      </section>

      {/* Server vs Client Safety */}
      <section
        id="client-vs-server"
        className="space-y-4 pt-4 border-t border-zinc-900/80"
      >
        <h2 className="text-2xl font-semibold text-white tracking-tight">
          Server vs. Client Safety
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Server secrets (database credentials, auth secrets) stay inside{' '}
          <code className="text-orange-400 font-mono text-xs">apps/server</code>{' '}
          and backend packages, while only public browser variables use{' '}
          <code className="text-orange-400 font-mono text-xs">
            NEXT_PUBLIC_
          </code>{' '}
          or <code className="text-orange-400 font-mono text-xs">VITE_</code>{' '}
          prefixes. Root{' '}
          <code className="text-orange-400 font-mono text-xs">.gitignore</code>{' '}
          ignores{' '}
          <code className="text-orange-400 font-mono text-xs">.env</code> and{' '}
          <code className="text-orange-400 font-mono text-xs">.env.*</code>{' '}
          while keeping{' '}
          <code className="text-orange-400 font-mono text-xs">
            !.env.example
          </code>{' '}
          tracked.
        </p>
      </section>
    </div>
  );
};

export default EnvironmentContent;
