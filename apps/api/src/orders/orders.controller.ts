import type { AuthUser, Order } from '@food/shared';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CancelOrderDto } from './dto/cancel-order.dto.js';
import { AddOrderItemDto, UpdateOrderItemDto } from './dto/order-item.dto.js';
import { CreateOrderDto, UpdateOrderDto } from './dto/order.dto.js';
import { PayOrderDto } from './dto/pay-order.dto.js';
import { OrderCancellationService } from './order-cancellation.service.js';
import { OrderEditingService } from './order-editing.service.js';
import { OrderPaymentService } from './order-payment.service.js';
import { OrdersQueryService } from './orders-query.service.js';

const UUID = new ParseUUIDPipe();
const OPTIONAL_UUID = new ParseUUIDPipe({ optional: true });

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly queries: OrdersQueryService,
    private readonly editing: OrderEditingService,
    private readonly payments: OrderPaymentService,
    private readonly cancellations: OrderCancellationService,
  ) {}

  @Get('open')
  listOpen(
    @CurrentUser() user: AuthUser,
    @Query('branchId', OPTIONAL_UUID) branchId?: string,
  ): Promise<Order[]> {
    return this.queries.listOpen(user, branchId);
  }

  @Get(':id')
  get(
    @CurrentUser() user: AuthUser,
    @Param('id', UUID) id: string,
  ): Promise<Order> {
    return this.queries.get(user, id);
  }

  @Post()
  @Roles('Cashier')
  create(
    @CurrentUser() user: AuthUser,
    @Body() body: CreateOrderDto,
  ): Promise<Order> {
    return this.editing.create(user, body);
  }

  @Patch(':id')
  @Roles('Cashier')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', UUID) id: string,
    @Body() body: UpdateOrderDto,
  ): Promise<Order> {
    return this.editing.update(user, id, body);
  }

  @Post(':id/items')
  @Roles('Cashier')
  addItem(
    @CurrentUser() user: AuthUser,
    @Param('id', UUID) id: string,
    @Body() body: AddOrderItemDto,
  ): Promise<Order> {
    return this.editing.addItem(user, id, body);
  }

  @Patch(':id/items/:itemId')
  @Roles('Cashier')
  updateItem(
    @CurrentUser() user: AuthUser,
    @Param('id', UUID) id: string,
    @Param('itemId', UUID) itemId: string,
    @Body() body: UpdateOrderItemDto,
  ): Promise<Order> {
    return this.editing.updateItem(user, id, itemId, body);
  }

  @Delete(':id/items/:itemId')
  @Roles('Cashier')
  removeItem(
    @CurrentUser() user: AuthUser,
    @Param('id', UUID) id: string,
    @Param('itemId', UUID) itemId: string,
  ): Promise<Order> {
    return this.editing.removeItem(user, id, itemId);
  }

  @Post(':id/pay')
  @Roles('Cashier')
  @HttpCode(HttpStatus.OK)
  pay(
    @CurrentUser() user: AuthUser,
    @Param('id', UUID) id: string,
    @Body() body: PayOrderDto,
  ): Promise<Order> {
    return this.payments.pay(user, id, body);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  cancel(
    @CurrentUser() user: AuthUser,
    @Param('id', UUID) id: string,
    @Body() body: CancelOrderDto,
  ): Promise<Order> {
    return this.cancellations.cancel(user, id, body);
  }
}
