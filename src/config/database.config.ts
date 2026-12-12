import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import type { Env } from './env.js';

type DatabaseEnv = Pick<
  Env,
  'DB_HOST' | 'DB_PORT' | 'DB_NAME' | 'DB_USER' | 'DB_PASSWORD'
>;

/**
 * PostgreSQL connection options, shared by the Nest app (app.module.ts)
 * and the TypeORM CLI (database/data-source.ts) so both use the same database.
 */
export function databaseOptions(env: DatabaseEnv): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    // Tables change only through migrations: synchronize can drop columns and data.
    synchronize: false,
    // UUID defaults with gen_random_uuid(), built into PostgreSQL 13+ (no extension needed).
    uuidExtension: 'pgcrypto',
    migrations: [join(import.meta.dirname, '../database/migrations/*.js')],
    // Migrations are applied as a separate step (npm run migration:run, or the
    // "migrate" service in docker-compose.yml), never by every instance at boot.
    migrationsRun: false,
  };
}
