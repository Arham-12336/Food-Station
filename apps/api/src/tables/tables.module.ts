import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BranchEntity } from '../branches/branch.entity.js';
import { DiningTableEntity } from './dining-table.entity.js';
import { DiningTablesController } from './dining-tables.controller.js';
import { DiningTablesService } from './dining-tables.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([DiningTableEntity, BranchEntity])],
  controllers: [DiningTablesController],
  providers: [DiningTablesService],
})
export class TablesModule {}
