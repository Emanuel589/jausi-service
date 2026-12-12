import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../config/database.config.js';
import { validateEnv } from '../config/env.js';

// Used only by the TypeORM CLI (npm run migration:*), which runs outside Nest.
// Variables already set in the environment win over .env.
if (existsSync('.env')) process.loadEnvFile('.env');

const env = validateEnv(process.env);

export default new DataSource({
  ...databaseOptions(env),
  entities: [join(import.meta.dirname, '../**/*.entity.js')],
});
