import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BranchEntity } from '../branches/branch.entity.js';
import { CashiersController } from './cashiers.controller.js';
import { CashiersService } from './cashiers.service.js';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, BranchEntity])],
  controllers: [CashiersController],
  providers: [UsersService, CashiersService],
  exports: [UsersService],
})
export class UsersModule {}
