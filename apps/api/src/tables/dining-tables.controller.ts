import type { AuthUser, DiningTable } from '@food/shared';
import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { canAccessBranch } from '../auth/branch-access.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { DiningTablesService } from './dining-tables.service.js';
import {
  CreateDiningTableDto,
  UpdateDiningTableDto,
} from './dto/dining-table.dto.js';

@Controller('branches/:branchId/tables')
export class DiningTablesController {
  constructor(private readonly tables: DiningTablesService) {}

  @Get()
  list(
    @Param('branchId', ParseUUIDPipe) branchId: string,
    @CurrentUser() user: AuthUser,
  ): Promise<DiningTable[]> {
    if (!canAccessBranch(user, branchId)) {
      throw new ForbiddenException();
    }
    return user.role === 'Owner'
      ? this.tables.listAll(branchId)
      : this.tables.listActive(branchId);
  }

  @Post()
  @Roles('Owner')
  create(
    @Param('branchId', ParseUUIDPipe) branchId: string,
    @Body() body: CreateDiningTableDto,
  ): Promise<DiningTable> {
    return this.tables.create(branchId, body);
  }

  @Patch(':id')
  @Roles('Owner')
  update(
    @Param('branchId', ParseUUIDPipe) branchId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateDiningTableDto,
  ): Promise<DiningTable> {
    return this.tables.update(branchId, id, body);
  }
}
