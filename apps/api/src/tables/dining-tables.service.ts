import type { DiningTable } from '@food/shared';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BranchEntity } from '../branches/branch.entity.js';
import { DiningTableEntity } from './dining-table.entity.js';
import {
  CreateDiningTableDto,
  UpdateDiningTableDto,
} from './dto/dining-table.dto.js';
import { toDiningTable } from './to-dining-table.js';

@Injectable()
export class DiningTablesService {
  constructor(
    @InjectRepository(DiningTableEntity)
    private readonly tables: Repository<DiningTableEntity>,
    @InjectRepository(BranchEntity)
    private readonly branches: Repository<BranchEntity>,
  ) {}

  async listAll(branchId: string): Promise<DiningTable[]> {
    await this.assertBranchExists(branchId);
    const tables = await this.tables.find({
      where: { branchId },
      order: { name: 'ASC' },
    });
    return tables.map(toDiningTable);
  }

  async listActive(branchId: string): Promise<DiningTable[]> {
    const tables = await this.tables.find({
      where: { branchId, isActive: true },
      order: { name: 'ASC' },
    });
    return tables.map(toDiningTable);
  }

  async create(
    branchId: string,
    request: CreateDiningTableDto,
  ): Promise<DiningTable> {
    await this.assertBranchExists(branchId);
    await this.assertNameIsFree(branchId, request.name);
    const table = await this.tables.save(
      this.tables.create({ name: request.name, branchId }),
    );
    return toDiningTable(table);
  }

  async update(
    branchId: string,
    id: string,
    request: UpdateDiningTableDto,
  ): Promise<DiningTable> {
    const table = await this.tables.findOneBy({ id, branchId });
    if (!table) {
      throw new NotFoundException('Table not found');
    }
    if (request.name && request.name !== table.name) {
      await this.assertNameIsFree(branchId, request.name);
    }
    const updated = await this.tables.save(this.tables.merge(table, request));
    return toDiningTable(updated);
  }

  private async assertBranchExists(branchId: string): Promise<void> {
    if (!(await this.branches.existsBy({ id: branchId }))) {
      throw new NotFoundException('Branch not found');
    }
  }

  private async assertNameIsFree(
    branchId: string,
    name: string,
  ): Promise<void> {
    if (await this.tables.existsBy({ branchId, name })) {
      throw new ConflictException(
        `A table named "${name}" already exists at this branch`,
      );
    }
  }
}
