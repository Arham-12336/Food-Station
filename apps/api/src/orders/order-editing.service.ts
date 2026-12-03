import { ORDER_LIMITS, type AuthUser, type Order } from '@food/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { CustomersService } from '../customers/customers.service.js';
import { isUniqueViolation } from '../database/unique-violation.js';
import {
  BUSINESS_SETTINGS_ROW_ID,
  BusinessSettingsEntity,
} from '../settings/business-settings.entity.js';
import { ShiftsService } from '../shifts/shifts.service.js';
import { DiningTableEntity } from '../tables/dining-table.entity.js';
import { DiscountDto } from './dto/discount.dto.js';
import { OrderCustomerDto } from './dto/order-customer.dto.js';
import { AddOrderItemDto, UpdateOrderItemDto } from './dto/order-item.dto.js';
import { CreateOrderDto, UpdateOrderDto } from './dto/order.dto.js';
import { OrderItemEntity } from './entities/order-item.entity.js';
import {
  ONE_OPEN_ORDER_PER_TABLE_INDEX,
  OrderEntity,
} from './entities/order.entity.js';
import { OrderNumberAllocator } from './order-number.allocator.js';
import {
  findCreateOrderProblem,
  findUpdateOrderProblem,
} from './order-shape.js';
import { assertOrderIsOpen, OrderStore } from './order-store.js';

const TABLE_TAKEN_MESSAGE =
  'This table already has an open order. Add items to that order instead.';
const MAX_ITEMS_MESSAGE = 'This order already has the maximum number of items';

@Injectable()
export class OrderEditingService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly store: OrderStore,
    private readonly numbers: OrderNumberAllocator,
    private readonly shifts: ShiftsService,
    private readonly customers: CustomersService,
  ) {}

  async create(user: AuthUser, request: CreateOrderDto): Promise<Order> {
    throwIfProblem(findCreateOrderProblem(request));
    const shift = await this.shifts.requireOpenShift(user.id);
    try {
      return await this.dataSource.transaction(async (manager) => {
        const table = request.tableId
          ? await this.findFreeTable(manager, shift.branchId, request.tableId)
          : null;
        const customer = request.customer
          ? await this.customers.saveLatestDetails(manager, request.customer)
          : null;
        const { orderNumber, businessDate } = await this.numbers.allocate(
          manager,
          shift.branchId,
        );
        const order = await manager.save(
          manager.create(OrderEntity, {
            branchId: shift.branchId,
            orderNumber,
            businessDate,
            type: request.type,
            status: 'Open',
            tableId: table?.id ?? null,
            customerId: customer?.id ?? null,
            ...customerSnapshot(request.customer),
            deliveryCharge: request.deliveryCharge ?? 0,
            taxRatePercent: await currentTaxRate(manager),
            createdById: user.id,
          }),
        );
        for (const [index, item] of (request.items ?? []).entries()) {
          await this.insertItem(manager, order.id, index + 1, item);
        }
        return this.store.saveRepriced(manager, order);
      });
    } catch (error) {
      if (isUniqueViolation(error, ONE_OPEN_ORDER_PER_TABLE_INDEX)) {
        throw new ConflictException(TABLE_TAKEN_MESSAGE);
      }
      throw error;
    }
  }

  async update(
    user: AuthUser,
    orderId: string,
    request: UpdateOrderDto,
  ): Promise<Order> {
    await this.shifts.requireOpenShift(user.id);
    return this.dataSource.transaction(async (manager) => {
      const order = await this.lockOpenOrder(manager, orderId, user);
      throwIfProblem(findUpdateOrderProblem(order.type, request));
      if (request.billDiscount !== undefined) {
        applyBillDiscount(order, request.billDiscount);
      }
      if (request.deliveryCharge !== undefined) {
        order.deliveryCharge = request.deliveryCharge;
      }
      if (request.customer) {
        const customer = await this.customers.saveLatestDetails(
          manager,
          request.customer,
        );
        Object.assign(order, {
          customerId: customer.id,
          ...customerSnapshot(request.customer),
        });
      }
      return this.store.saveRepriced(manager, order);
    });
  }

  async addItem(
    user: AuthUser,
    orderId: string,
    request: AddOrderItemDto,
  ): Promise<Order> {
    await this.shifts.requireOpenShift(user.id);
    return this.dataSource.transaction(async (manager) => {
      const order = await this.lockOpenOrder(manager, orderId, user);
      const items = await this.store.loadItems(manager, order.id);
      if (items.length >= ORDER_LIMITS.maxItemsPerOrder) {
        throw new BadRequestException(MAX_ITEMS_MESSAGE);
      }
      const nextLineNumber =
        Math.max(0, ...items.map(({ lineNumber }) => lineNumber)) + 1;
      await this.insertItem(manager, order.id, nextLineNumber, request);
      return this.store.saveRepriced(manager, order);
    });
  }

  async updateItem(
    user: AuthUser,
    orderId: string,
    itemId: string,
    request: UpdateOrderItemDto,
  ): Promise<Order> {
    await this.shifts.requireOpenShift(user.id);
    return this.dataSource.transaction(async (manager) => {
      const order = await this.lockOpenOrder(manager, orderId, user);
      const item = await manager.findOneBy(OrderItemEntity, {
        id: itemId,
        orderId: order.id,
      });
      if (!item) {
        throw new NotFoundException('Order item not found');
      }
      if (request.quantity !== undefined) {
        item.quantity = request.quantity;
      }
      if (request.discount !== undefined) {
        item.discountKind = request.discount?.kind ?? null;
        item.discountValue = request.discount?.value ?? null;
      }
      await manager.save(item);
      return this.store.saveRepriced(manager, order);
    });
  }

  async removeItem(
    user: AuthUser,
    orderId: string,
    itemId: string,
  ): Promise<Order> {
    await this.shifts.requireOpenShift(user.id);
    return this.dataSource.transaction(async (manager) => {
      const order = await this.lockOpenOrder(manager, orderId, user);
      const result = await manager.delete(OrderItemEntity, {
        id: itemId,
        orderId: order.id,
      });
      if (!result.affected) {
        throw new NotFoundException('Order item not found');
      }
      return this.store.saveRepriced(manager, order);
    });
  }

  private async lockOpenOrder(
    manager: EntityManager,
    orderId: string,
    user: AuthUser,
  ): Promise<OrderEntity> {
    const order = await this.store.lockAccessibleOrder(manager, orderId, user);
    assertOrderIsOpen(order);
    return order;
  }

  private async insertItem(
    manager: EntityManager,
    orderId: string,
    lineNumber: number,
    request: AddOrderItemDto,
  ): Promise<void> {
    const menuItem = await this.store.findAvailableMenuItem(
      manager,
      request.menuItemId,
    );
    await manager.save(
      manager.create(OrderItemEntity, {
        orderId,
        lineNumber,
        menuItemId: menuItem.id,
        itemName: menuItem.name,
        pricingUnit: menuItem.pricingUnit,
        unitPrice: menuItem.price,
        quantity: request.quantity,
        discountKind: request.discount?.kind ?? null,
        discountValue: request.discount?.value ?? null,
      }),
    );
  }

  private async findFreeTable(
    manager: EntityManager,
    branchId: string,
    tableId: string,
  ): Promise<DiningTableEntity> {
    const table = await manager.findOneBy(DiningTableEntity, {
      id: tableId,
      branchId,
      isActive: true,
    });
    if (!table) {
      throw new BadRequestException(
        'This table is not available at your branch',
      );
    }
    const openOrder = await manager.findOneBy(OrderEntity, {
      tableId,
      status: 'Open',
    });
    if (openOrder) {
      throw new ConflictException(
        `Table ${table.name} already has an open order (#${openOrder.orderNumber}). Add items to that order instead.`,
      );
    }
    return table;
  }
}

function throwIfProblem(problem: string | null): void {
  if (problem) {
    throw new BadRequestException(problem);
  }
}

function applyBillDiscount(order: OrderEntity, discount: DiscountDto | null) {
  order.billDiscountKind = discount?.kind ?? null;
  order.billDiscountValue = discount?.value ?? null;
}

function customerSnapshot(customer: OrderCustomerDto | undefined) {
  return {
    customerPhone: customer?.phone ?? null,
    customerName: customer?.name ?? null,
    deliveryAddress: customer?.address ?? null,
  };
}

async function currentTaxRate(manager: EntityManager): Promise<number> {
  const settings = await manager.findOneByOrFail(BusinessSettingsEntity, {
    id: BUSINESS_SETTINGS_ROW_ID,
  });
  return settings.taxRatePercent;
}
