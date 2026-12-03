import type { AuthUser, Order } from '@food/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { canAccessBranch } from '../auth/branch-access.js';
import { MenuItemEntity } from '../menu/menu-item.entity.js';
import { DiningTableEntity } from '../tables/dining-table.entity.js';
import { OrderItemEntity } from './entities/order-item.entity.js';
import { OrderEntity } from './entities/order.entity.js';
import { applyPricing } from './order-pricing.js';
import { toOrder } from './to-order.js';

@Injectable()
export class OrderStore {
  async lockAccessibleOrder(
    manager: EntityManager,
    orderId: string,
    user: AuthUser,
  ): Promise<OrderEntity> {
    const order = await manager.findOne(OrderEntity, {
      where: { id: orderId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!order || !canAccessBranch(user, order.branchId)) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  loadItems(
    manager: EntityManager,
    orderId: string,
  ): Promise<OrderItemEntity[]> {
    return manager.find(OrderItemEntity, {
      where: { orderId },
      order: { lineNumber: 'ASC' },
    });
  }

  async findAvailableMenuItem(
    manager: EntityManager,
    menuItemId: string,
  ): Promise<MenuItemEntity> {
    const menuItem = await manager.findOne(MenuItemEntity, {
      where: { id: menuItemId, isActive: true, category: { isActive: true } },
      relations: { category: true },
    });
    if (!menuItem) {
      throw new BadRequestException('This menu item is not available');
    }
    return menuItem;
  }

  async saveRepriced(
    manager: EntityManager,
    order: OrderEntity,
  ): Promise<Order> {
    const items = await this.loadItems(manager, order.id);
    applyPricing(order, items);
    await manager.save(items);
    await manager.save(order);
    return this.toResponse(manager, order, items);
  }

  async toResponse(
    manager: EntityManager,
    order: OrderEntity,
    items: OrderItemEntity[],
  ): Promise<Order> {
    const table = order.tableId
      ? await manager.findOneBy(DiningTableEntity, { id: order.tableId })
      : null;
    return toOrder(order, items, table?.name ?? null);
  }
}

export function assertOrderIsOpen(order: OrderEntity): void {
  if (order.status !== 'Open') {
    throw new ConflictException(
      `Order #${order.orderNumber} is ${order.status.toLowerCase()} and can no longer be changed`,
    );
  }
}
