import type { AuthUser, Branch } from '@food/shared';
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
import { BranchesService } from './branches.service.js';
import { CreateBranchDto } from './dto/create-branch.dto.js';
import { UpdateBranchDto } from './dto/update-branch.dto.js';

@Controller('branches')
export class BranchesController {
  constructor(private readonly branches: BranchesService) {}

  @Get()
  @Roles('Owner')
  list(): Promise<Branch[]> {
    return this.branches.list();
  }

  @Get(':id')
  get(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<Branch> {
    if (!canAccessBranch(user, id)) {
      throw new ForbiddenException();
    }
    return this.branches.get(id);
  }

  @Post()
  @Roles('Owner')
  create(@Body() body: CreateBranchDto): Promise<Branch> {
    return this.branches.create(body);
  }

  @Patch(':id')
  @Roles('Owner')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateBranchDto,
  ): Promise<Branch> {
    return this.branches.update(id, body);
  }
}
