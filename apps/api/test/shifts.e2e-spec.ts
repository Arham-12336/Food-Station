import type { CurrentShiftResponse, Shift } from '@food/shared';
import request from 'supertest';
import { BranchEntity } from '../src/branches/branch.entity.js';
import {
  NO_OPEN_SHIFT_MESSAGE,
  ShiftsService,
} from '../src/shifts/shifts.service.js';
import { User } from '../src/users/user.entity.js';
import { createTestApp, type TestApp } from './support/test-app.js';

describe('Shifts (e2e)', () => {
  let testApp: TestApp;
  let branch: BranchEntity;

  const server = () => testApp.app.getHttpServer();

  async function cashierWithCookie(): Promise<{
    cashier: User;
    cookie: string;
  }> {
    const cashier = await testApp.createUser('Cashier', branch.id);
    return { cashier, cookie: await testApp.sessionCookie(cashier) };
  }

  beforeAll(async () => {
    testApp = await createTestApp();
    branch = await testApp.createBranch();
  });

  afterAll(async () => {
    await testApp.close();
  });

  it('reports no current shift before the cashier opens one', async () => {
    const { cookie } = await cashierWithCookie();

    const response = await request(server())
      .get('/api/shifts/current')
      .set('Cookie', cookie)
      .expect(200);

    expect(response.body).toEqual({ shift: null });
  });

  it('opens a shift at the cashier’s own branch with the opening cash', async () => {
    const { cashier, cookie } = await cashierWithCookie();

    const opened = await request(server())
      .post('/api/shifts')
      .set('Cookie', cookie)
      .send({ openingCash: 2500.5 })
      .expect(201);
    const current = await request(server())
      .get('/api/shifts/current')
      .set('Cookie', cookie)
      .expect(200);

    const shift = opened.body as Shift;
    expect(shift).toMatchObject({
      branchId: branch.id,
      cashierId: cashier.id,
      openingCash: 2500.5,
      closedAt: null,
    });
    expect(Number.isNaN(Date.parse(shift.openedAt))).toBe(false);
    expect((current.body as CurrentShiftResponse).shift?.id).toBe(shift.id);
  });

  it('refuses a second open shift for the same cashier', async () => {
    const { cookie } = await cashierWithCookie();
    await request(server())
      .post('/api/shifts')
      .set('Cookie', cookie)
      .send({ openingCash: 0 })
      .expect(201);

    const second = await request(server())
      .post('/api/shifts')
      .set('Cookie', cookie)
      .send({ openingCash: 100 })
      .expect(409);

    expect(second.body.message).toMatch(/already have an open shift/);
  });

  it('keeps one cashier’s shift separate from another’s', async () => {
    const first = await cashierWithCookie();
    const second = await cashierWithCookie();
    await request(server())
      .post('/api/shifts')
      .set('Cookie', first.cookie)
      .send({ openingCash: 1000 })
      .expect(201);

    const response = await request(server())
      .get('/api/shifts/current')
      .set('Cookie', second.cookie)
      .expect(200);

    expect(response.body).toEqual({ shift: null });
  });

  it('refuses two opens sent at the same moment', async () => {
    const { cookie } = await cashierWithCookie();

    const statuses = await Promise.all(
      [1, 2, 3].map(async () => {
        const response = await request(server())
          .post('/api/shifts')
          .set('Cookie', cookie)
          .send({ openingCash: 500 });
        return response.status;
      }),
    );

    expect(statuses.filter((status) => status === 201)).toHaveLength(1);
    expect(statuses.filter((status) => status === 409)).toHaveLength(2);
  });

  it.each([-1, 10.555, '500', 1_000_000.01])(
    'rejects an opening cash of %j',
    async (openingCash) => {
      const { cookie } = await cashierWithCookie();

      await request(server())
        .post('/api/shifts')
        .set('Cookie', cookie)
        .send({ openingCash })
        .expect(400);
    },
  );

  it('does not let the owner open a shift', async () => {
    const owner = await testApp.createUser('Owner', null);
    const cookie = await testApp.sessionCookie(owner);

    await request(server())
      .post('/api/shifts')
      .set('Cookie', cookie)
      .send({ openingCash: 100 })
      .expect(403);
  });

  it('blocks work that needs an open shift until one is opened', async () => {
    const { cashier, cookie } = await cashierWithCookie();
    const shifts = testApp.app.get(ShiftsService);

    await expect(shifts.requireOpenShift(cashier.id)).rejects.toThrow(
      NO_OPEN_SHIFT_MESSAGE,
    );
    await request(server())
      .post('/api/shifts')
      .set('Cookie', cookie)
      .send({ openingCash: 0 })
      .expect(201);
    await expect(shifts.requireOpenShift(cashier.id)).resolves.toMatchObject({
      cashierId: cashier.id,
      branchId: branch.id,
    });
  });
});
