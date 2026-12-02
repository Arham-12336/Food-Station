import request from 'supertest';
import { BranchEntity } from '../src/branches/branch.entity.js';
import { SettingsService } from '../src/settings/settings.service.js';
import { User } from '../src/users/user.entity.js';
import { createTestApp, type TestApp } from './support/test-app.js';

describe('Branches, cashiers and settings (e2e)', () => {
  let testApp: TestApp;
  let ownBranch: BranchEntity;
  let otherBranch: BranchEntity;
  let cashier: User;
  let ownerCookie: string;
  let cashierCookie: string;
  let originalTaxRate: number;

  const server = () => testApp.app.getHttpServer();
  const asOwner = () => ({ Cookie: ownerCookie });
  const asCashier = () => ({ Cookie: cashierCookie });

  beforeAll(async () => {
    testApp = await createTestApp();
    ownBranch = await testApp.createBranch();
    otherBranch = await testApp.createBranch();
    const owner = await testApp.createUser('Owner', null);
    cashier = await testApp.createUser('Cashier', ownBranch.id);
    ownerCookie = await testApp.loginCookie(owner.username);
    cashierCookie = await testApp.loginCookie(cashier.username);
    originalTaxRate = (await testApp.app.get(SettingsService).get())
      .taxRatePercent;
  });

  afterAll(async () => {
    await request(server())
      .put('/api/settings')
      .set(asOwner())
      .send({ taxRatePercent: originalTaxRate });
    await testApp.close();
  });

  describe('branches', () => {
    it('lets only the owner list and create branches', async () => {
      await request(server()).get('/api/branches').set(asCashier()).expect(403);
      await request(server())
        .post('/api/branches')
        .set(asCashier())
        .send({ name: testApp.uniqueName('branch'), address: 'A', phone: '1' })
        .expect(403);

      const list = await request(server())
        .get('/api/branches')
        .set(asOwner())
        .expect(200);
      expect(list.body).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: ownBranch.id })]),
      );
    });

    it('creates a branch with trimmed values and an empty footer by default', async () => {
      const name = testApp.uniqueName('branch');

      const response = await request(server())
        .post('/api/branches')
        .set(asOwner())
        .send({ name: `  ${name} `, address: ' Main Bazar ', phone: '0300' })
        .expect(201);

      expect(response.body).toMatchObject({
        name,
        address: 'Main Bazar',
        phone: '0300',
        receiptFooter: '',
        isActive: true,
      });
    });

    it('rejects a duplicate branch name and an incomplete body', async () => {
      await request(server())
        .post('/api/branches')
        .set(asOwner())
        .send({ name: ownBranch.name, address: 'A', phone: '1' })
        .expect(409);
      await request(server())
        .post('/api/branches')
        .set(asOwner())
        .send({ name: testApp.uniqueName('branch') })
        .expect(400);
    });

    it('lets a cashier read only their own branch', async () => {
      await request(server())
        .get(`/api/branches/${ownBranch.id}`)
        .set(asCashier())
        .expect(200);
      await request(server())
        .get(`/api/branches/${otherBranch.id}`)
        .set(asCashier())
        .expect(403);
    });

    it('refuses to deactivate a branch that still has active cashiers', async () => {
      const branch = await testApp.createBranch();
      const branchCashier = await testApp.createUser('Cashier', branch.id);

      const blocked = await request(server())
        .patch(`/api/branches/${branch.id}`)
        .set(asOwner())
        .send({ isActive: false })
        .expect(409);
      expect(blocked.body.message).toMatch(/1 active cashier/);

      await testApp.users.update({ id: branchCashier.id }, { isActive: false });
      const allowed = await request(server())
        .patch(`/api/branches/${branch.id}`)
        .set(asOwner())
        .send({ isActive: false })
        .expect(200);
      expect(allowed.body.isActive).toBe(false);
    });
  });

  describe('cashiers', () => {
    it('lets only the owner manage cashiers', async () => {
      await request(server()).get('/api/cashiers').set(asCashier()).expect(403);
    });

    it('creates a cashier who can then sign in', async () => {
      const username = testApp.uniqueName('cashier');

      const response = await request(server())
        .post('/api/cashiers')
        .set(asOwner())
        .send({
          username: username.toUpperCase(),
          fullName: ' New Cashier ',
          password: 'first-password',
          branchId: ownBranch.id,
        })
        .expect(201);

      expect(response.body).toMatchObject({
        username,
        fullName: 'New Cashier',
        branchId: ownBranch.id,
        isActive: true,
      });
      expect(response.body).not.toHaveProperty('passwordHash');
      await testApp.loginCookie(username, 'first-password');
    });

    it('rejects a taken username, a short password and an inactive branch', async () => {
      const inactiveBranch = await testApp.createBranch({ isActive: false });
      const validBody = {
        username: testApp.uniqueName('cashier'),
        fullName: 'Someone',
        password: 'long-enough-1',
        branchId: ownBranch.id,
      };

      await request(server())
        .post('/api/cashiers')
        .set(asOwner())
        .send({ ...validBody, username: cashier.username })
        .expect(409);
      await request(server())
        .post('/api/cashiers')
        .set(asOwner())
        .send({ ...validBody, password: 'short' })
        .expect(400);
      await request(server())
        .post('/api/cashiers')
        .set(asOwner())
        .send({ ...validBody, branchId: inactiveBranch.id })
        .expect(400);
    });

    it('moves a cashier to another branch and resets their password', async () => {
      const movable = await testApp.createUser('Cashier', ownBranch.id);

      const moved = await request(server())
        .patch(`/api/cashiers/${movable.id}`)
        .set(asOwner())
        .send({ branchId: otherBranch.id })
        .expect(200);
      expect(moved.body.branchId).toBe(otherBranch.id);

      await request(server())
        .put(`/api/cashiers/${movable.id}/password`)
        .set(asOwner())
        .send({ password: 'brand-new-password' })
        .expect(204);
      await testApp.loginCookie(movable.username, 'brand-new-password');
    });

    it('does not treat the owner as a cashier', async () => {
      const owner = await testApp.createUser('Owner', null);

      await request(server())
        .patch(`/api/cashiers/${owner.id}`)
        .set(asOwner())
        .send({ fullName: 'Hijacked' })
        .expect(404);
    });
  });

  describe('settings', () => {
    it('lets any signed-in user read the tax rate', async () => {
      const response = await request(server())
        .get('/api/settings')
        .set(asCashier())
        .expect(200);

      expect(typeof response.body.taxRatePercent).toBe('number');
    });

    it('lets only the owner change the tax rate', async () => {
      await request(server())
        .put('/api/settings')
        .set(asCashier())
        .send({ taxRatePercent: 5 })
        .expect(403);

      const response = await request(server())
        .put('/api/settings')
        .set(asOwner())
        .send({ taxRatePercent: 16.5 })
        .expect(200);
      expect(response.body).toEqual({ taxRatePercent: 16.5 });
    });

    it.each([-1, 100.01, 16.555, '16'])(
      'rejects the tax rate %j',
      async (taxRatePercent) => {
        await request(server())
          .put('/api/settings')
          .set(asOwner())
          .send({ taxRatePercent })
          .expect(400);
      },
    );
  });
});
