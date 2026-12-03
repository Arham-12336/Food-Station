import { calculateChange, type AuthUser, type Order } from '@food/shared';
import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ShiftsService } from '../shifts/shifts.service.js';
import { PayOrderDto } from './dto/pay-order.dto.js';
import { OrderEntity } from './entities/order.entity.js';
import { applyPricing } from './order-pricing.js';
import { assertOrderIsOpen, OrderStore } from './order-store.js';

@Injectable()
export class OrderPaymentService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly store: OrderStore,
    private readonly shifts: ShiftsService,
  ) {}

  async pay(
    user: AuthUser,
    orderId: string,
    request: PayOrderDto,
  ): Promise<Order> {
    const shift = await this.shifts.requireOpenShift(user.id);
    return this.dataSource.transaction(async (manager) => {
      const order = await this.store.lockAccessibleOrder(
        manager,
        orderId,
        user,
      );
      assertOrderIsOpen(order);
      const items = await this.store.loadItems(manager, order.id);
      if (items.length === 0) {
        throw new BadRequestException(
          'Add at least one item before taking payment',
        );
      }
      applyPricing(order, items);
      recordPayment(order, request);
      order.status = 'Paid';
      order.paidAt = new Date();
      order.paidShiftId = shift.id;
      await manager.save(items);
      await manager.save(order);
      return this.store.toResponse(manager, order, items);
    });
  }
}

function recordPayment(order: OrderEntity, request: PayOrderDto): void {
  order.paymentMethod = request.paymentMethod;
  if (request.paymentMethod === 'Card') {
    order.amountReceived = order.total;
    order.changeGiven = 0;
    return;
  }
  if (request.amountReceived === undefined) {
    throw new BadRequestException('Enter the cash received from the customer');
  }
  order.changeGiven = calculateChange(order.total, request.amountReceived);
  order.amountReceived = request.amountReceived;
}
