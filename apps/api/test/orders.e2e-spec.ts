import type {
  CreateOrderRequest,
  Order,
  OrderCustomer,
  Shift,
} from '@food/shared';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { BranchEntity } from '../src/branches/branch.entity.js';
import { MenuCategoryEntity } from '../src/menu/menu-category.entity.js';
import { MenuItemEntity } from '../src/menu/menu-item.entity.js';
import { SettingsService } from '../src/settings/settings.service.js';
import { DiningTableEntity } from '../src/tables/dining-table.entity.js';
import { createTestApp, type TestApp } from './support/test-app.js';

const TAX_RATE = 10;

interface Staff {
  cookie: string;
  shift: Shift | null;
}

describe('Orders (e2e)', () => {
  let testApp: TestApp;
  let dataSource: DataSource;
  let originalTaxRate: number;
  let branch: BranchEntity;
  let otherBranch: BranchEntity;
  let table: DiningTableEntity;
  let otherBranchTable: DiningTableEntity;
  let gulabJamun: MenuItemEntity;
  let samosa: MenuItemEntity;
  let retiredItem: MenuItemEntity;
  let cashier: Staff;
  let secondCashier: Staff;
  let otherBranchCashier: Staff;
  let cashierWithoutShift: Staff;
  let owner: Staff;

  const server = () => testApp.app.getHttpServer();

  async function staff(
    role: 'Owner' | 'Cashier',
    branchId: string | null,
    openShift: boolean,
  ): Promise<Staff> {
    const user = await testApp.createUser(role, branchId);
    const cookie = await testApp.sessionCookie(user);
    if (!openShift) {
      return { cookie, shift: null };
    }
    const response = await request(server())
      .post('/api/shifts')
      .set('Cookie', cookie)
      .send({ openingCash: 1000 })
      .expect(201);
    return { cookie, shift: response.body as Shift };
  }

  async function createOrder(
    who: Staff,
    body: CreateOrderRequest,
    expectedStatus = 201,
  ) {
    return request(server())
      .post('/api/orders')
      .set('Cookie', who.cookie)
      .send(body)
      .expect(expectedStatus);
  }

  async function takeaway(who: Staff = cashier): Promise<Order> {
    const response = await createOrder(who, {
      type: 'Takeaway',
      items: [{ menuItemId: samosa.id, quantity: 2 }],
    });
    return response.body as Order;
  }

  function customer(overrides: Partial<OrderCustomer> = {}): OrderCustomer {
    const digits = String(Date.now()).slice(-7);
    return {
      phone: `0399${digits}`,
      name: 'Sana Khan',
      address: 'House 12, Street 4',
      ...overrides,
    };
  }

  beforeAll(async () => {
    testApp = await createTestApp();
    dataSource = testApp.app.get(DataSource);
    const settings = testApp.app.get(SettingsService);
    originalTaxRate = (await settings.get()).taxRatePercent;
    await settings.update({ taxRatePercent: TAX_RATE });

    branch = await testApp.createBranch();
    otherBranch = await testApp.createBranch();
    const tables = dataSource.getRepository(DiningTableEntity);
    table = await tables.save(
      tables.create({ branchId: branch.id, name: 'T1' }),
    );
    otherBranchTable = await tables.save(
      tables.create({ branchId: otherBranch.id, name: 'T1' }),
    );

    const categories = dataSource.getRepository(MenuCategoryEntity);
    const items = dataSource.getRepository(MenuItemEntity);
    const category = await categories.save(
      categories.create({ name: testApp.uniqueName('category'), sortOrder: 1 }),
    );
    const menuItem = (name: string, overrides: Partial<MenuItemEntity>) =>
      items.save(
        items.create({
          categoryId: category.id,
          name,
          pricingUnit: 'Piece',
          price: 50,
          ...overrides,
        }),
      );
    gulabJamun = await menuItem('Gulab Jamun', {
      pricingUnit: 'Kg',
      price: 1200,
    });
    samosa = await menuItem('Samosa', {});
    retiredItem = await menuItem('Retired', { isActive: false });

    cashier = await staff('Cashier', branch.id, true);
    secondCashier = await staff('Cashier', branch.id, true);
    otherBranchCashier = await staff('Cashier', otherBranch.id, true);
    cashierWithoutShift = await staff('Cashier', branch.id, false);
    owner = await staff('Owner', null, false);
  });

  afterAll(async () => {
    await testApp.app
      .get(SettingsService)
      .update({ taxRatePercent: originalTaxRate });
    await testApp.close();
  });

  describe('creating orders', () => {
    it('needs an open shift', async () => {
      const response = await createOrder(
        cashierWithoutShift,
        { type: 'Takeaway' },
        409,
      );

      expect(response.body.message).toMatch(/Open a shift/);
    });

    it('prices a takeaway order with weight and piece items plus tax', async () => {
      const response = await createOrder(cashier, {
        type: 'Takeaway',
        items: [
          { menuItemId: gulabJamun.id, quantity: 0.75 },
          { menuItemId: samosa.id, quantity: 3 },
        ],
      });

      const order = response.body as Order;
      expect(order).toMatchObject({
        branchId: branch.id,
        type: 'Takeaway',
        status: 'Open',
        taxRatePercent: TAX_RATE,
        subtotal: 1050,
        taxAmount: 105,
        total: 1155,
        paymentMethod: null,
      });
      expect(
        order.items.map(({ name, lineTotal }) => [name, lineTotal]),
      ).toEqual([
        ['Gulab Jamun', 900],
        ['Samosa', 150],
      ]);
    });

    it('rejects totals sent by the client', async () => {
      await request(server())
        .post('/api/orders')
        .set('Cookie', cashier.cookie)
        .send({ type: 'Takeaway', total: 1 })
        .expect(400);
    });

    it('numbers orders per branch and day without gaps or duplicates under load', async () => {
      const orders = await Promise.all([1, 2, 3, 4, 5].map(() => takeaway()));
      const numbers = orders
        .map(({ orderNumber }) => orderNumber)
        .sort((a, b) => a - b);
      const first = numbers[0] ?? 0;

      expect(numbers).toEqual([
        first,
        first + 1,
        first + 2,
        first + 3,
        first + 4,
      ]);
      expect(new Set(orders.map(({ businessDate }) => businessDate)).size).toBe(
        1,
      );
    });

    it('starts a separate count at another branch', async () => {
      const freshBranch = await testApp.createBranch();
      const freshCashier = await staff('Cashier', freshBranch.id, true);

      const order = await takeaway(freshCashier);

      expect(order.orderNumber).toBe(1);
    });

    it.each([
      [
        'an inactive menu item',
        () => ({ menuItemId: retiredItem.id, quantity: 1 }),
        /not available/,
      ],
      [
        'half a piece',
        () => ({ menuItemId: samosa.id, quantity: 1.5 }),
        /whole number/,
      ],
      [
        'a discount larger than the line',
        () => ({
          menuItemId: samosa.id,
          quantity: 1,
          discount: { kind: 'Amount' as const, value: 60 },
        }),
        /cannot be more than/,
      ],
    ])('rejects %s', async (_label, item, message) => {
      const response = await createOrder(
        cashier,
        { type: 'Takeaway', items: [item()] },
        400,
      );

      expect(response.body.message).toMatch(message);
    });
  });

  describe('dine-in orders', () => {
    it('keeps one open order per table and frees the table once paid', async () => {
      const first = await createOrder(cashier, {
        type: 'DineIn',
        tableId: table.id,
        items: [{ menuItemId: samosa.id, quantity: 1 }],
      });
      expect((first.body as Order).tableName).toBe('T1');

      const taken = await createOrder(
        secondCashier,
        { type: 'DineIn', tableId: table.id },
        409,
      );
      expect(taken.body.message).toMatch(/Table T1 already has an open order/);

      await request(server())
        .post(`/api/orders/${(first.body as Order).id}/pay`)
        .set('Cookie', cashier.cookie)
        .send({ paymentMethod: 'Card' })
        .expect(200);
      await createOrder(cashier, { type: 'DineIn', tableId: table.id });
    });

    it('rejects a table from another branch', async () => {
      const response = await createOrder(
        cashier,
        { type: 'DineIn', tableId: otherBranchTable.id },
        400,
      );

      expect(response.body.message).toMatch(/not available at your branch/);
    });
  });

  describe('delivery orders', () => {
    it('saves the customer, adds an untaxed delivery charge, and remembers the latest address', async () => {
      const details = customer({ phone: '0399-111 2233' });
      const response = await createOrder(cashier, {
        type: 'Delivery',
        customer: details,
        deliveryCharge: 150,
        items: [{ menuItemId: gulabJamun.id, quantity: 1 }],
      });

      const order = response.body as Order;
      expect(order.customer).toEqual({ ...details, phone: '03991112233' });
      expect(order).toMatchObject({
        subtotal: 1200,
        taxAmount: 120,
        deliveryCharge: 150,
        total: 1470,
      });

      await createOrder(cashier, {
        type: 'Delivery',
        customer: { ...details, address: 'New flat, Block C' },
        items: [{ menuItemId: samosa.id, quantity: 1 }],
      });
      const lookup = await request(server())
        .get('/api/customers/by-phone/0399%20111%202233')
        .set('Cookie', cashier.cookie)
        .expect(200);
      expect(lookup.body).toMatchObject({
        phone: '03991112233',
        address: 'New flat, Block C',
      });
    });

    it('needs the customer details', async () => {
      await createOrder(cashier, { type: 'Delivery' }, 400);
    });
  });

  describe('editing an open order', () => {
    it('recalculates after adding, changing, discounting and removing items', async () => {
      const order = await takeaway();
      const path = `/api/orders/${order.id}`;

      const added = await request(server())
        .post(`${path}/items`)
        .set('Cookie', cashier.cookie)
        .send({ menuItemId: gulabJamun.id, quantity: 0.5 })
        .expect(201);
      expect((added.body as Order).subtotal).toBe(700);

      const sweetLine = (added.body as Order).items[1];
      const changed = await request(server())
        .patch(`${path}/items/${sweetLine?.id}`)
        .set('Cookie', cashier.cookie)
        .send({ quantity: 1, discount: { kind: 'Percent', value: 10 } })
        .expect(200);
      expect((changed.body as Order).items[1]?.lineTotal).toBe(1080);

      const discounted = await request(server())
        .patch(path)
        .set('Cookie', cashier.cookie)
        .send({ billDiscount: { kind: 'Amount', value: 180 } })
        .expect(200);
      expect(discounted.body as Order).toMatchObject({
        subtotal: 1180,
        billDiscountAmount: 180,
        taxAmount: 100,
        total: 1100,
      });

      const blocked = await request(server())
        .delete(`${path}/items/${sweetLine?.id}`)
        .set('Cookie', cashier.cookie)
        .expect(400);
      expect(blocked.body.message).toMatch(/Bill discount cannot be more than/);

      await request(server())
        .patch(path)
        .set('Cookie', cashier.cookie)
        .send({ billDiscount: null })
        .expect(200);
      const removed = await request(server())
        .delete(`${path}/items/${sweetLine?.id}`)
        .set('Cookie', cashier.cookie)
        .expect(200);
      expect((removed.body as Order).items).toHaveLength(1);
      expect((removed.body as Order).total).toBe(110);
    });

    it('keeps the price an item had when it was added', async () => {
      const order = await takeaway();
      await dataSource
        .getRepository(MenuItemEntity)
        .update({ id: samosa.id }, { price: 70 });

      const response = await request(server())
        .get(`/api/orders/${order.id}`)
        .set('Cookie', cashier.cookie)
        .expect(200);

      await dataSource
        .getRepository(MenuItemEntity)
        .update({ id: samosa.id }, { price: 50 });
      expect((response.body as Order).items[0]?.unitPrice).toBe(50);
    });

    it('keeps delivery-only fields off a takeaway order', async () => {
      const order = await takeaway();

      await request(server())
        .patch(`/api/orders/${order.id}`)
        .set('Cookie', cashier.cookie)
        .send({ deliveryCharge: 100 })
        .expect(400);
    });
  });

  describe('payment', () => {
    it('takes cash, works out the change, and credits the paying cashier’s shift', async () => {
      const order = await takeaway(cashier);

      const response = await request(server())
        .post(`/api/orders/${order.id}/pay`)
        .set('Cookie', secondCashier.cookie)
        .send({ paymentMethod: 'Cash', amountReceived: 500 })
        .expect(200);

      expect(response.body as Order).toMatchObject({
        status: 'Paid',
        total: 110,
        paymentMethod: 'Cash',
        amountReceived: 500,
        changeGiven: 390,
        paidShiftId: secondCashier.shift?.id,
      });
    });

    it('charges a card the exact total', async () => {
      const order = await takeaway();

      const response = await request(server())
        .post(`/api/orders/${order.id}/pay`)
        .set('Cookie', cashier.cookie)
        .send({ paymentMethod: 'Card' })
        .expect(200);

      expect(response.body as Order).toMatchObject({
        amountReceived: 110,
        changeGiven: 0,
      });
    });

    it('rejects too little cash, missing cash and an empty order', async () => {
      const order = await takeaway();
      const pay = (orderId: string, body: object) =>
        request(server())
          .post(`/api/orders/${orderId}/pay`)
          .set('Cookie', cashier.cookie)
          .send(body);

      const tooLittle = await pay(order.id, {
        paymentMethod: 'Cash',
        amountReceived: 100,
      }).expect(400);
      expect(tooLittle.body.message).toMatch(/less than the total/);
      await pay(order.id, { paymentMethod: 'Cash' }).expect(400);

      const empty = await createOrder(cashier, { type: 'Takeaway' });
      const emptyPay = await pay((empty.body as Order).id, {
        paymentMethod: 'Card',
      }).expect(400);
      expect(emptyPay.body.message).toMatch(/at least one item/);
    });

    it('locks a paid order against changes and a second payment', async () => {
      const order = await takeaway();
      const path = `/api/orders/${order.id}`;
      await request(server())
        .post(`${path}/pay`)
        .set('Cookie', cashier.cookie)
        .send({ paymentMethod: 'Card' })
        .expect(200);

      await request(server())
        .post(`${path}/pay`)
        .set('Cookie', cashier.cookie)
        .send({ paymentMethod: 'Card' })
        .expect(409);
      const edit = await request(server())
        .post(`${path}/items`)
        .set('Cookie', cashier.cookie)
        .send({ menuItemId: samosa.id, quantity: 1 })
        .expect(409);
      expect(edit.body.message).toMatch(/is paid and can no longer be changed/);
    });
  });

  describe('cancellation', () => {
    it('lets a cashier cancel an open order', async () => {
      const order = await takeaway();

      const response = await request(server())
        .post(`/api/orders/${order.id}/cancel`)
        .set('Cookie', cashier.cookie)
        .send({})
        .expect(200);

      expect(response.body as Order).toMatchObject({
        status: 'Cancelled',
        cancelReason: null,
      });
      await request(server())
        .post(`/api/orders/${order.id}/cancel`)
        .set('Cookie', cashier.cookie)
        .send({})
        .expect(409);
    });

    it('lets only the owner cancel a paid bill, and only with a reason', async () => {
      const order = await takeaway();
      const path = `/api/orders/${order.id}`;
      await request(server())
        .post(`${path}/pay`)
        .set('Cookie', cashier.cookie)
        .send({ paymentMethod: 'Card' })
        .expect(200);

      await request(server())
        .post(`${path}/cancel`)
        .set('Cookie', cashier.cookie)
        .send({ reason: 'Wrong item' })
        .expect(403);
      await request(server())
        .post(`${path}/cancel`)
        .set('Cookie', owner.cookie)
        .send({ reason: ' ' })
        .expect(400);
      const cancelled = await request(server())
        .post(`${path}/cancel`)
        .set('Cookie', owner.cookie)
        .send({ reason: 'Customer returned the order' })
        .expect(200);

      expect(cancelled.body as Order).toMatchObject({
        status: 'Cancelled',
        cancelReason: 'Customer returned the order',
        paymentMethod: 'Card',
      });
    });
  });

  describe('reading orders', () => {
    it('lists only the open orders of the cashier’s branch', async () => {
      const open = await takeaway();
      const paid = await takeaway();
      await request(server())
        .post(`/api/orders/${paid.id}/pay`)
        .set('Cookie', cashier.cookie)
        .send({ paymentMethod: 'Card' })
        .expect(200);
      const elsewhere = await takeaway(otherBranchCashier);

      const response = await request(server())
        .get('/api/orders/open')
        .set('Cookie', cashier.cookie)
        .expect(200);

      const ids = (response.body as Order[]).map(({ id }) => id);
      expect(ids).toContain(open.id);
      expect(ids).not.toContain(paid.id);
      expect(ids).not.toContain(elsewhere.id);
    });

    it('asks the owner to choose a branch for open orders', async () => {
      await request(server())
        .get('/api/orders/open')
        .set('Cookie', owner.cookie)
        .expect(400);
      await request(server())
        .get(`/api/orders/open?branchId=${branch.id}`)
        .set('Cookie', owner.cookie)
        .expect(200);
    });

    it('hides another branch’s orders from a cashier', async () => {
      const order = await takeaway();

      await request(server())
        .get(`/api/orders/${order.id}`)
        .set('Cookie', otherBranchCashier.cookie)
        .expect(404);
      await request(server())
        .post(`/api/orders/${order.id}/items`)
        .set('Cookie', otherBranchCashier.cookie)
        .send({ menuItemId: samosa.id, quantity: 1 })
        .expect(404);
      await request(server())
        .post(`/api/orders/${order.id}/pay`)
        .set('Cookie', otherBranchCashier.cookie)
        .send({ paymentMethod: 'Card' })
        .expect(404);
    });

    it('does not let the owner take orders', async () => {
      await createOrder(owner, { type: 'Takeaway' }, 403);
    });
  });
});
