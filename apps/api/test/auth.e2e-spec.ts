import { SESSION_COOKIE_NAME } from '@food/shared';
import request from 'supertest';
import { User } from '../src/users/user.entity.js';
import {
  createTestApp,
  TEST_PASSWORD,
  type TestApp,
} from './support/test-app.js';

function readSessionCookie(setCookieHeader: string[] | string | undefined) {
  const cookies = [setCookieHeader ?? []].flat();
  return cookies.find((cookie) => cookie.startsWith(`${SESSION_COOKIE_NAME}=`));
}

describe('Auth (e2e)', () => {
  let testApp: TestApp;
  let activeUser: User;
  let inactiveUser: User;

  beforeAll(async () => {
    testApp = await createTestApp();
    const branch = await testApp.createBranch();
    activeUser = await testApp.createUser('Cashier', branch.id, {
      fullName: 'E2E Cashier',
    });
    inactiveUser = await testApp.createUser('Cashier', branch.id, {
      isActive: false,
    });
  });

  afterAll(async () => {
    await testApp.close();
  });

  function login(username: string, password: string) {
    return request(testApp.app.getHttpServer())
      .post('/api/auth/login')
      .send({ username, password });
  }

  it('logs in, sets an httpOnly session cookie and returns the user', async () => {
    const response = await login(activeUser.username, TEST_PASSWORD);

    expect(response.status).toBe(200);
    const cookie = readSessionCookie(response.headers['set-cookie']);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(response.body).toEqual({
      id: activeUser.id,
      username: activeUser.username,
      fullName: 'E2E Cashier',
      role: 'Cashier',
      branchId: activeUser.branchId,
    });
  });

  it('accepts the username in any letter case and with spaces around it', async () => {
    const response = await login(
      `  ${activeUser.username.toUpperCase()} `,
      TEST_PASSWORD,
    );

    expect(response.status).toBe(200);
  });

  it('rejects a wrong password and an unknown user with the same message', async () => {
    const wrongPassword = await login(activeUser.username, 'not-the-password');
    const unknownUser = await login(
      testApp.uniqueName('nobody'),
      TEST_PASSWORD,
    );

    expect(wrongPassword.status).toBe(401);
    expect(unknownUser.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownUser.body.message);
  });

  it('rejects an inactive user', async () => {
    const response = await login(inactiveUser.username, TEST_PASSWORD);

    expect(response.status).toBe(401);
  });

  it('rejects a login body with unknown fields', async () => {
    const response = await request(testApp.app.getHttpServer())
      .post('/api/auth/login')
      .send({
        username: activeUser.username,
        password: TEST_PASSWORD,
        role: 'Owner',
      });

    expect(response.status).toBe(400);
  });

  it('returns the current user from the session cookie', async () => {
    const cookie = await testApp.loginCookie(activeUser.username);

    const response = await request(testApp.app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookie);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(activeUser.id);
  });

  it('rejects /me without a session cookie or with a forged one', async () => {
    const server = testApp.app.getHttpServer();
    const withoutCookie = await request(server).get('/api/auth/me');
    const forged = await request(server)
      .get('/api/auth/me')
      .set('Cookie', `${SESSION_COOKIE_NAME}=not.a.jwt`);

    expect(withoutCookie.status).toBe(401);
    expect(forged.status).toBe(401);
  });

  it('ends an existing session when the user is deactivated', async () => {
    const cookie = await testApp.loginCookie(activeUser.username);
    await testApp.users.update({ id: activeUser.id }, { isActive: false });

    const response = await request(testApp.app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookie);

    await testApp.users.update({ id: activeUser.id }, { isActive: true });
    expect(response.status).toBe(401);
  });

  it('clears the session cookie on logout', async () => {
    const response = await request(testApp.app.getHttpServer()).post(
      '/api/auth/logout',
    );

    expect(response.status).toBe(204);
    expect(readSessionCookie(response.headers['set-cookie'])).toMatch(
      /Expires=Thu, 01 Jan 1970/,
    );
  });

  it('blocks login after too many attempts from the same address', async () => {
    const statuses: number[] = [];
    for (let attempt = 0; attempt < 12; attempt += 1) {
      statuses.push((await login(activeUser.username, 'wrong')).status);
    }

    expect(statuses).toContain(429);
  });
});
