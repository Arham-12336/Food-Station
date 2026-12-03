import { ORDER_LIMITS, type AuthUser, type Order } from '@food/shared';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CancelOrderDto } from './dto/cancel-order.dto.js';
import { OrderEntity } from './entities/order.entity.js';
import { OrderStore } from './order-store.js';

@Injectable()
export class OrderCancellationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly store: OrderStore,
  ) {}

  cancel(
    user: AuthUser,
    orderId: string,
    request: CancelOrderDto,
  ): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const order = await this.store.lockAccessibleOrder(
        manager,
        orderId,
        user,
      );
      const reason = request.reason || null;
      assertCanCancel(order, user, reason);
      order.status = 'Cancelled';
      order.cancelledAt = new Date();
      order.cancelledById = user.id;
      order.cancelReason = reason;
      await manager.save(order);
      const items = await this.store.loadItems(manager, order.id);
      return this.store.toResponse(manager, order, items);
    });
  }
}

function assertCanCancel(
  order: OrderEntity,
  user: AuthUser,
  reason: string | null,
): void {
  if (order.status === 'Cancelled') {
    throw new ConflictException(
      `Order #${order.orderNumber} is already cancelled`,
    );
  }
  if (order.status !== 'Paid') {
    return;
  }
  if (user.role !== 'Owner') {
    throw new ForbiddenException('Only the owner can cancel a paid bill');
  }
  if (!reason || reason.length < ORDER_LIMITS.minCancelReason) {
    throw new BadRequestException(
      `Give a reason of at least ${ORDER_LIMITS.minCancelReason} characters for cancelling a paid bill`,
    );
  }
}
