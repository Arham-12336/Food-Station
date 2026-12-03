import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomersModule } from '../customers/customers.module.js';
import { ShiftsModule } from '../shifts/shifts.module.js';
import { OrderCounterEntity } from './entities/order-counter.entity.js';
import { OrderItemEntity } from './entities/order-item.entity.js';
import { OrderEntity } from './entities/order.entity.js';
import { OrderCancellationService } from './order-cancellation.service.js';
import { OrderEditingService } from './order-editing.service.js';
import { OrderNumberAllocator } from './order-number.allocator.js';
import { OrderPaymentService } from './order-payment.service.js';
import { OrderStore } from './order-store.js';
import { OrdersQueryService } from './orders-query.service.js';
import { OrdersController } from './orders.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrderEntity,
      OrderItemEntity,
      OrderCounterEntity,
    ]),
    ShiftsModule,
    CustomersModule,
  ],
  controllers: [OrdersController],
  providers: [
    OrderStore,
    OrderNumberAllocator,
    OrdersQueryService,
    OrderEditingService,
    OrderPaymentService,
    OrderCancellationService,
  ],
})
export class OrdersModule {}
