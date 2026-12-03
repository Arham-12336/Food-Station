import { SESSION_COOKIE_NAME, type UserRole } from '@food/shared';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { DataSource, Repository } from 'typeorm';
import { AppModule } from '../../src/app.module.js';
import { AuthService } from '../../src/auth/auth.service.js';
import { hashPassword } from '../../src/auth/password-hashing.js';
import { BranchEntity } from '../../src/branches/branch.entity.js';
import { configureApp } from '../../src/configure-app.js';
import { toAuthUser } from '../../src/users/to-auth-user.js';
import { User } from '../../src/users/user.entity.js';

export const TEST_PASSWORD = 'test-password-123';

const CLEANUP_STATEMENTS = [
  `WITH removed AS (
     DELETE FROM orders WHERE branch_id IN (SELECT id FROM branches WHERE name LIKE $1)
     RETURNING customer_id
   )
   DELETE FROM customers WHERE id IN (SELECT customer_id FROM removed)`,
  'DELETE FROM order_counters WHERE branch_id IN (SELECT id FROM branches WHERE name LIKE $1)',
  'DELETE FROM shifts WHERE cashier_id IN (SELECT id FROM users WHERE username LIKE $1)',
  'DELETE FROM dining_tables WHERE branch_id IN (SELECT id FROM branches WHERE name LIKE $1)',
  'DELETE FROM menu_items WHERE category_id IN (SELECT id FROM menu_categories WHERE name LIKE $1)',
  'DELETE FROM menu_categories WHERE name LIKE $1',
  'DELETE FROM users WHERE username LIKE $1',
  'DELETE FROM branches WHERE name LIKE $1',
];

export interface TestApp {
  app: NestExpressApplication;
  users: Repository<User>;
  branches: Repository<BranchEntity>;
  uniqueName: (label: string) => string;
  createBranch: (overrides?: Partial<BranchEntity>) => Promise<BranchEntity>;
  createUser: (
    role: UserRole,
    branchId: string | null,
    overrides?: Partial<User>,
  ) => Promise<User>;
  loginCookie: (username: string, password?: string) => Promise<string>;
  sessionCookie: (user: User) => Promise<string>;
  close: () => Promise<void>;
}

export async function createTestApp(): Promise<TestApp> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();

  const users = moduleRef.get<Repository<User>>(getRepositoryToken(User));
  const branches = moduleRef.get<Repository<BranchEntity>>(
    getRepositoryToken(BranchEntity),
  );
  const runId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const namePattern = `e2e\\_%\\_${runId}\\_%`;
  const passwordHash = await hashPassword(TEST_PASSWORD);
  let counter = 0;

  function uniqueName(label: string): string {
    counter += 1;
    return `e2e_${label}_${runId}_${counter}`;
  }

  return {
    app,
    users,
    branches,
    uniqueName,
    createBranch: (overrides = {}) =>
      branches.save(
        branches.create({
          name: uniqueName('branch'),
          address: 'Test address',
          phone: '0300-0000000',
          ...overrides,
        }),
      ),
    createUser: (role, branchId, overrides = {}) =>
      users.save(
        users.create({
          username: uniqueName(role.toLowerCase()),
          passwordHash,
          fullName: `E2E ${role}`,
          role,
          branchId,
          ...overrides,
        }),
      ),
    loginCookie: (username, password = TEST_PASSWORD) =>
      loginCookie(app, username, password),
    sessionCookie: async (user) => {
      const token = await app
        .get(AuthService)
        .issueSessionToken(toAuthUser(user));
      return `${SESSION_COOKIE_NAME}=${token}`;
    },
    async close() {
      const dataSource = moduleRef.get(DataSource);
      for (const statement of CLEANUP_STATEMENTS) {
        await dataSource.query(statement, [namePattern]);
      }
      await app.close();
    },
  };
}

async function loginCookie(
  app: NestExpressApplication,
  username: string,
  password: string,
): Promise<string> {
  const response = await request(app.getHttpServer())
    .post('/api/auth/login')
    .send({ username, password })
    .expect(200);
  const cookie = [response.headers['set-cookie'] ?? []]
    .flat()
    .find((value) => value.startsWith(`${SESSION_COOKIE_NAME}=`));
  if (!cookie) {
    throw new Error('Login did not set a session cookie');
  }
  return cookie;
}
