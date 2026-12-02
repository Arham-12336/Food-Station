import type { Cashier } from '@food/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hashPassword } from '../auth/password-hashing.js';
import { BranchEntity } from '../branches/branch.entity.js';
import { CreateCashierDto } from './dto/create-cashier.dto.js';
import { UpdateCashierDto } from './dto/update-cashier.dto.js';
import { toCashier } from './to-cashier.js';
import { User } from './user.entity.js';

@Injectable()
export class CashiersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(BranchEntity)
    private readonly branches: Repository<BranchEntity>,
  ) {}

  async list(): Promise<Cashier[]> {
    const cashiers = await this.users.find({
      where: { role: 'Cashier' },
      order: { fullName: 'ASC' },
    });
    return cashiers.map(toCashier);
  }

  async create(request: CreateCashierDto): Promise<Cashier> {
    if (await this.users.existsBy({ username: request.username })) {
      throw new ConflictException(
        `Username "${request.username}" is already taken`,
      );
    }
    await this.assertBranchIsActive(request.branchId);
    const cashier = await this.users.save(
      this.users.create({
        username: request.username,
        fullName: request.fullName,
        passwordHash: await hashPassword(request.password),
        role: 'Cashier',
        branchId: request.branchId,
      }),
    );
    return toCashier(cashier);
  }

  async update(id: string, request: UpdateCashierDto): Promise<Cashier> {
    const cashier = await this.findOrThrow(id);
    if (request.branchId && request.branchId !== cashier.branchId) {
      await this.assertBranchIsActive(request.branchId);
    }
    const updated = await this.users.save(this.users.merge(cashier, request));
    return toCashier(updated);
  }

  async resetPassword(id: string, password: string): Promise<void> {
    const cashier = await this.findOrThrow(id);
    await this.users.update(
      { id: cashier.id },
      { passwordHash: await hashPassword(password) },
    );
  }

  private async findOrThrow(id: string): Promise<User> {
    const cashier = await this.users.findOneBy({ id, role: 'Cashier' });
    if (!cashier) {
      throw new NotFoundException('Cashier not found');
    }
    return cashier;
  }

  private async assertBranchIsActive(branchId: string): Promise<void> {
    const branch = await this.branches.findOneBy({ id: branchId });
    if (!branch) {
      throw new BadRequestException('Branch not found');
    }
    if (!branch.isActive) {
      throw new BadRequestException(
        `Branch "${branch.name}" is inactive. Choose an active branch.`,
      );
    }
  }
}
