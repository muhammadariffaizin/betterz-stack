import 'dotenv/config';
import { SQL } from 'bun';
import { drizzle } from 'drizzle-orm/bun-sql';

// biome-ignore lint/performance/noNamespaceImport: Required for Drizzle schema configuration
import * as schema from './schema';

// Validate required environment variable
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required');
}

// One Bun SQL client per process. Vite re-evaluates this module on every hot
// reload; without reuse each reload opened a new pool and the old ones kept
// their connections until Postgres ran out ("too many clients").
const globalForDb = globalThis as typeof globalThis & { appSql?: SQL };
globalForDb.appSql ??= new SQL(process.env.DATABASE_URL);
export const client = globalForDb.appSql;

// Create Drizzle instance
export const db = drizzle({ client, schema });
