import { sql } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * Lazily-initialised database handle.
 *
 * DATABASE_URL is read on first use rather than at import time so that
 * `next build` (which imports route modules while collecting page data)
 * succeeds in environments where the variable is only set at runtime,
 * e.g. Vercel preview builds.
 */

type Db = NodePgDatabase<Record<string, never>>;

const globalForDb = globalThis as typeof globalThis & {
  __mi4Pool?: Pool;
  __mi4Db?: Db;
  __mi4SchemaReady?: Promise<void>;
};

function databaseUrl(): string {
  const url =
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.DATABASE_URL_UNPOOLED;
  if (!url) throw new Error("DATABASE_URL is required");
  return url;
}

export function getPool(): Pool {
  if (!globalForDb.__mi4Pool) {
    globalForDb.__mi4Pool = new Pool({
      connectionString: databaseUrl(),
      // Serverless functions run many short-lived instances; keep each small.
      max: process.env.VERCEL ? 3 : 10,
      idleTimeoutMillis: 10_000,
    });
  }
  return globalForDb.__mi4Pool;
}

function getDb(): Db {
  if (!globalForDb.__mi4Db) globalForDb.__mi4Db = drizzle(getPool());
  return globalForDb.__mi4Db;
}

/** Idempotent DDL mirroring src/db/schema.ts, run once per process. */
async function createSchema(db: Db): Promise<void> {
  await db.execute(sql`
    create table if not exists reports (
      id uuid primary key default gen_random_uuid(),
      workspace_key text not null,
      url text not null,
      normalized_url text not null,
      host text not null,
      overall_score integer not null,
      scores jsonb not null,
      payload jsonb not null,
      source text not null default 'live',
      duration_ms integer not null default 0,
      created_at timestamp with time zone not null default now()
    )`);
  await db.execute(sql`
    create index if not exists reports_workspace_created_idx
      on reports (workspace_key, created_at)`);
  await db.execute(sql`
    create index if not exists reports_normalized_created_idx
      on reports (normalized_url, created_at)`);
}

/** Returns a ready database handle, creating the reports table if needed. */
export async function database(): Promise<Db> {
  const db = getDb();
  if (process.env.MI4_SKIP_AUTO_MIGRATE === "1") return db;
  globalForDb.__mi4SchemaReady ??= createSchema(db).catch((error) => {
    globalForDb.__mi4SchemaReady = undefined; // retry on the next request
    throw error;
  });
  await globalForDb.__mi4SchemaReady;
  return db;
}
