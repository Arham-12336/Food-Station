import type { Customer } from '@food/shared';
import { Controller, Get, Param } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CustomersService } from './customers.service.js';

@Controller('customers')
@Roles('Cashier')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get('by-phone/:phone')
  findByPhone(@Param('phone') phone: string): Promise<Customer> {
    return this.customers.findByPhone(phone);
  }
}
