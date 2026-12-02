import type { Cashier } from '@food/shared';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CashiersService } from './cashiers.service.js';
import { CreateCashierDto } from './dto/create-cashier.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { UpdateCashierDto } from './dto/update-cashier.dto.js';

@Controller('cashiers')
@Roles('Owner')
export class CashiersController {
  constructor(private readonly cashiers: CashiersService) {}

  @Get()
  list(): Promise<Cashier[]> {
    return this.cashiers.list();
  }

  @Post()
  create(@Body() body: CreateCashierDto): Promise<Cashier> {
    return this.cashiers.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateCashierDto,
  ): Promise<Cashier> {
    return this.cashiers.update(id, body);
  }

  @Put(':id/password')
  @HttpCode(HttpStatus.NO_CONTENT)
  resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ResetPasswordDto,
  ): Promise<void> {
    return this.cashiers.resetPassword(id, body.password);
  }
}
