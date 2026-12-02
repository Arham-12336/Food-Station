import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { ENV_FILE_PATHS } from '../config/env-files.js';
import { validateEnvironment } from '../config/environment.js';
import { buildDatabaseOptions } from './database-options.js';

for (const envFilePath of ENV_FILE_PATHS.filter(existsSync)) {
  process.loadEnvFile(envFilePath);
}

export default new DataSource({
  ...buildDatabaseOptions(validateEnvironment(process.env)),
  entities: [`${import.meta.dirname}/../**/*.entity.js`],
  migrations: [`${import.meta.dirname}/migrations/*.js`],
});
