import type { Branch } from '@food/shared';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity.js';
import { BranchEntity } from './branch.entity.js';
import { CreateBranchDto } from './dto/create-branch.dto.js';
import { UpdateBranchDto } from './dto/update-branch.dto.js';
import { toBranch } from './to-branch.js';

@Injectable()
export class BranchesService {
  constructor(
    @InjectRepository(BranchEntity)
    private readonly branches: Repository<BranchEntity>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async list(): Promise<Branch[]> {
    const branches = await this.branches.find({ order: { name: 'ASC' } });
    return branches.map(toBranch);
  }

  async get(id: string): Promise<Branch> {
    return toBranch(await this.findOrThrow(id));
  }

  async create(request: CreateBranchDto): Promise<Branch> {
    await this.assertNameIsFree(request.name);
    const branch = await this.branches.save(this.branches.create(request));
    return toBranch(branch);
  }

  async update(id: string, request: UpdateBranchDto): Promise<Branch> {
    const branch = await this.findOrThrow(id);
    if (request.name && request.name !== branch.name) {
      await this.assertNameIsFree(request.name);
    }
    if (request.isActive === false && branch.isActive) {
      await this.assertHasNoActiveCashiers(id);
    }
    const updated = await this.branches.save(
      this.branches.merge(branch, request),
    );
    return toBranch(updated);
  }

  private async findOrThrow(id: string): Promise<BranchEntity> {
    const branch = await this.branches.findOneBy({ id });
    if (!branch) {
      throw new NotFoundException('Branch not found');
    }
    return branch;
  }

  private async assertNameIsFree(name: string): Promise<void> {
    if (await this.branches.existsBy({ name })) {
      throw new ConflictException(`A branch named "${name}" already exists`);
    }
  }

  private async assertHasNoActiveCashiers(branchId: string): Promise<void> {
    const activeCashiers = await this.users.countBy({
      branchId,
      role: 'Cashier',
      isActive: true,
    });
    if (activeCashiers > 0) {
      throw new ConflictException(
        `This branch still has ${activeCashiers} active cashier(s). Move them to another branch or deactivate them first.`,
      );
    }
  }
}
