import { DataSourceOptions } from 'typeorm';
import { Environment } from '../config/environment.js';
import { SnakeNamingStrategy } from './snake-naming.strategy.js';

type DatabaseEnvironment = Pick<
  Environment,
  | 'POSTGRES_HOST'
  | 'POSTGRES_PORT'
  | 'POSTGRES_USER'
  | 'POSTGRES_PASSWORD'
  | 'POSTGRES_DB'
>;

export function buildDatabaseOptions(
  environment: DatabaseEnvironment,
): DataSourceOptions {
  return {
    type: 'postgres',
    host: environment.POSTGRES_HOST,
    port: environment.POSTGRES_PORT,
    username: environment.POSTGRES_USER,
    password: environment.POSTGRES_PASSWORD,
    database: environment.POSTGRES_DB,
    namingStrategy: new SnakeNamingStrategy(),
    uuidExtension: 'pgcrypto',
    synchronize: false,
    migrationsTableName: 'migrations',
  };
}
