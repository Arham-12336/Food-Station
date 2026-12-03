import type { MenuCategory, MenuItem } from '@food/shared';
import request from 'supertest';
import { BranchEntity } from '../src/branches/branch.entity.js';
import { createTestApp, type TestApp } from './support/test-app.js';

describe('Menu and tables (e2e)', () => {
  let testApp: TestApp;
  let ownBranch: BranchEntity;
  let otherBranch: BranchEntity;
  let ownerCookie: string;
  let cashierCookie: string;

  const server = () => testApp.app.getHttpServer();
  const asOwner = () => ({ Cookie: ownerCookie });
  const asCashier = () => ({ Cookie: cashierCookie });

  async function createCategory(
    overrides: Partial<MenuCategory> = {},
  ): Promise<MenuCategory> {
    const response = await request(server())
      .post('/api/menu/categories')
      .set(asOwner())
      .send({
        name: testApp.uniqueName('category'),
        sortOrder: 1,
        ...overrides,
      })
      .expect(201);
    return response.body as MenuCategory;
  }

  async function createItem(
    categoryId: string,
    overrides: Partial<MenuItem> = {},
  ): Promise<MenuItem> {
    const response = await request(server())
      .post('/api/menu/items')
      .set(asOwner())
      .send({
        categoryId,
        name: testApp.uniqueName('item'),
        pricingUnit: 'Kg',
        price: 1200,
        ...overrides,
      })
      .expect(201);
    return response.body as MenuItem;
  }

  beforeAll(async () => {
    testApp = await createTestApp();
    ownBranch = await testApp.createBranch();
    otherBranch = await testApp.createBranch();
    const owner = await testApp.createUser('Owner', null);
    const cashier = await testApp.createUser('Cashier', ownBranch.id);
    ownerCookie = await testApp.loginCookie(owner.username);
    cashierCookie = await testApp.loginCookie(cashier.username);
  });

  afterAll(async () => {
    await testApp.close();
  });

  describe('menu categories', () => {
    it('lets only the owner create and edit categories', async () => {
      const category = await createCategory();

      await request(server())
        .post('/api/menu/categories')
        .set(asCashier())
        .send({ name: testApp.uniqueName('category'), sortOrder: 1 })
        .expect(403);
      await request(server())
        .patch(`/api/menu/categories/${category.id}`)
        .set(asCashier())
        .send({ name: 'Renamed' })
        .expect(403);
    });

    it('rejects a duplicate name and a negative display order', async () => {
      const category = await createCategory();

      await request(server())
        .post('/api/menu/categories')
        .set(asOwner())
        .send({ name: category.name, sortOrder: 1 })
        .expect(409);
      await request(server())
        .post('/api/menu/categories')
        .set(asOwner())
        .send({ name: testApp.uniqueName('category'), sortOrder: -1 })
        .expect(400);
    });

    it('shows inactive categories to the owner but not to a cashier', async () => {
      const category = await createCategory();
      await request(server())
        .patch(`/api/menu/categories/${category.id}`)
        .set(asOwner())
        .send({ isActive: false })
        .expect(200);

      const ownerList = await request(server())
        .get('/api/menu/categories')
        .set(asOwner())
        .expect(200);
      const cashierList = await request(server())
        .get('/api/menu/categories')
        .set(asCashier())
        .expect(200);

      const ids = (list: MenuCategory[]) => list.map(({ id }) => id);
      expect(ids(ownerList.body as MenuCategory[])).toContain(category.id);
      expect(ids(cashierList.body as MenuCategory[])).not.toContain(
        category.id,
      );
    });
  });

  describe('menu items', () => {
    it('creates a per-kg item and returns the price as a number', async () => {
      const category = await createCategory();

      const item = await createItem(category.id, { price: 1250.5 });

      expect(item).toMatchObject({
        categoryId: category.id,
        pricingUnit: 'Kg',
        price: 1250.5,
        isActive: true,
      });
    });

    it.each([
      ['a zero price', { price: 0 }],
      ['three decimals', { price: 10.555 }],
      ['a price as text', { price: '100' }],
      ['an unknown pricing unit', { pricingUnit: 'Gram' }],
    ])('rejects %s', async (_label, overrides) => {
      const category = await createCategory();

      await request(server())
        .post('/api/menu/items')
        .set(asOwner())
        .send({
          categoryId: category.id,
          name: testApp.uniqueName('item'),
          pricingUnit: 'Piece',
          price: 100,
          ...overrides,
        })
        .expect(400);
    });

    it('rejects the same item name twice in one category but allows it in another', async () => {
      const first = await createCategory();
      const second = await createCategory();
      const item = await createItem(first.id);

      await request(server())
        .post('/api/menu/items')
        .set(asOwner())
        .send({
          categoryId: first.id,
          name: item.name,
          pricingUnit: 'Kg',
          price: 1,
        })
        .expect(409);
      await createItem(second.id, { name: item.name });
    });

    it('hides inactive items and items of inactive categories from the cashier', async () => {
      const activeCategory = await createCategory();
      const inactiveCategory = await createCategory();
      const visible = await createItem(activeCategory.id);
      const inactiveItem = await createItem(activeCategory.id);
      const itemInInactiveCategory = await createItem(inactiveCategory.id);
      await request(server())
        .patch(`/api/menu/items/${inactiveItem.id}`)
        .set(asOwner())
        .send({ isActive: false })
        .expect(200);
      await request(server())
        .patch(`/api/menu/categories/${inactiveCategory.id}`)
        .set(asOwner())
        .send({ isActive: false })
        .expect(200);

      const cashierList = await request(server())
        .get('/api/menu/items')
        .set(asCashier())
        .expect(200);
      const ownerList = await request(server())
        .get('/api/menu/items')
        .set(asOwner())
        .expect(200);

      const cashierIds = (cashierList.body as MenuItem[]).map(({ id }) => id);
      const ownerIds = (ownerList.body as MenuItem[]).map(({ id }) => id);
      expect(cashierIds).toContain(visible.id);
      expect(cashierIds).not.toContain(inactiveItem.id);
      expect(cashierIds).not.toContain(itemInInactiveCategory.id);
      expect(ownerIds).toEqual(
        expect.arrayContaining([inactiveItem.id, itemInInactiveCategory.id]),
      );
    });

    it('moves an item to another category and changes its price', async () => {
      const first = await createCategory();
      const second = await createCategory();
      const item = await createItem(first.id);

      const response = await request(server())
        .patch(`/api/menu/items/${item.id}`)
        .set(asOwner())
        .send({ categoryId: second.id, price: 99.99, pricingUnit: 'Piece' })
        .expect(200);

      expect(response.body).toMatchObject({
        categoryId: second.id,
        price: 99.99,
        pricingUnit: 'Piece',
      });
    });
  });

  describe('dining tables', () => {
    const tablesPath = (branch: BranchEntity) =>
      `/api/branches/${branch.id}/tables`;

    it('lets the owner add tables and rejects a duplicate name at the same branch', async () => {
      await request(server())
        .post(tablesPath(ownBranch))
        .set(asOwner())
        .send({ name: 'T1' })
        .expect(201);

      await request(server())
        .post(tablesPath(ownBranch))
        .set(asOwner())
        .send({ name: 'T1' })
        .expect(409);
      await request(server())
        .post(tablesPath(otherBranch))
        .set(asOwner())
        .send({ name: 'T1' })
        .expect(201);
    });

    it('lets a cashier list only the active tables of their own branch', async () => {
      const created = await request(server())
        .post(tablesPath(ownBranch))
        .set(asOwner())
        .send({ name: 'Family 1' })
        .expect(201);
      await request(server())
        .patch(`${tablesPath(ownBranch)}/${created.body.id}`)
        .set(asOwner())
        .send({ isActive: false })
        .expect(200);

      const ownTables = await request(server())
        .get(tablesPath(ownBranch))
        .set(asCashier())
        .expect(200);
      await request(server())
        .get(tablesPath(otherBranch))
        .set(asCashier())
        .expect(403);

      const names = (ownTables.body as { name: string }[]).map(
        ({ name }) => name,
      );
      expect(names).toContain('T1');
      expect(names).not.toContain('Family 1');
    });

    it('does not let a cashier add tables', async () => {
      await request(server())
        .post(tablesPath(ownBranch))
        .set(asCashier())
        .send({ name: 'T9' })
        .expect(403);
    });

    it('does not edit a table through another branch', async () => {
      const created = await request(server())
        .post(tablesPath(ownBranch))
        .set(asOwner())
        .send({ name: 'T5' })
        .expect(201);

      await request(server())
        .patch(`${tablesPath(otherBranch)}/${created.body.id}`)
        .set(asOwner())
        .send({ name: 'Moved' })
        .expect(404);
    });
  });
});
