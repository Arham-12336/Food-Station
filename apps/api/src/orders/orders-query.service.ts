import type { AuthUser, Order } from '@food/shared';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { canAccessBranch } from '../auth/branch-access.js';
import { OrderEntity } from './entities/order.entity.js';
import { toOrder } from './to-order.js';

const WITH_ITEMS_AND_TABLE = { items: true, table: true } as const;

@Injectable()
export class OrdersQueryService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orders: Repository<OrderEntity>,
  ) {}

  async listOpen(user: AuthUser, requestedBranchId?: string): Promise<Order[]> {
    const branchId = user.role === 'Owner' ? requestedBranchId : user.branchId;
    if (!branchId) {
      throw new BadRequestException('Choose a branch');
    }
    const orders = await this.orders.find({
      where: { branchId, status: 'Open' },
      relations: WITH_ITEMS_AND_TABLE,
      order: { createdAt: 'ASC', items: { lineNumber: 'ASC' } },
    });
    return orders.map(toOrderWithRelations);
  }

  async get(user: AuthUser, orderId: string): Promise<Order> {
    const order = await this.orders.findOne({
      where: { id: orderId },
      relations: WITH_ITEMS_AND_TABLE,
      order: { items: { lineNumber: 'ASC' } },
    });
    if (!order || !canAccessBranch(user, order.branchId)) {
      throw new NotFoundException('Order not found');
    }
    return toOrderWithRelations(order);
  }
}

function toOrderWithRelations(order: OrderEntity): Order {
  return toOrder(order, order.items ?? [], order.table?.name ?? null);
}
