import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { config as loadEnv } from 'dotenv';
import pg from 'pg';

/**
 * Recrée le schéma `e2e` puis y applique toutes les migrations (comme en production).
 * Fichier autonome : Jest le charge directement avec Node, sans transformation des imports.
 * L'URL du schéma est transmise aux tests par E2E_DATABASE_URL (lue dans support/test-env.ts).
 */
const E2E_SCHEMA = 'e2e';

export default async function globalSetup(): Promise<void> {
  loadEnv({ path: path.resolve(import.meta.dirname, '../../../.env'), quiet: true });
  const base = process.env.DATABASE_URL;
  if (!base) {
    throw new Error('DATABASE_URL absente : copiez .env.example en .env et lancez docker compose.');
  }
  const url = new URL(base);
  url.searchParams.set('schema', E2E_SCHEMA);
  process.env.E2E_DATABASE_URL = url.toString();

  const client = new pg.Client({ connectionString: base });
  await client.connect();
  try {
    await client.query(`DROP SCHEMA IF EXISTS "${E2E_SCHEMA}" CASCADE`);
  } finally {
    await client.end();
  }
  execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy'], {
    cwd: path.resolve(import.meta.dirname, '..'),
    env: { ...process.env, DATABASE_URL: url.toString() },
    stdio: 'pipe',
  });
}
