import type { AuthUser, Shift } from '@food/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { isUniqueViolation } from '../database/unique-violation.js';
import {
  ONE_OPEN_SHIFT_PER_CASHIER_INDEX,
  ShiftEntity,
} from './shift.entity.js';
import { toShift } from './to-shift.js';

const SHIFT_ALREADY_OPEN_MESSAGE =
  'You already have an open shift. Close it before opening a new one.';
export const NO_OPEN_SHIFT_MESSAGE = 'Open a shift before taking orders.';

@Injectable()
export class ShiftsService {
  constructor(
    @InjectRepository(ShiftEntity)
    private readonly shifts: Repository<ShiftEntity>,
  ) {}

  async findCurrent(cashierId: string): Promise<Shift | null> {
    const shift = await this.findOpenShift(cashierId);
    return shift ? toShift(shift) : null;
  }

  async open(cashier: AuthUser, openingCash: number): Promise<Shift> {
    if (!cashier.branchId) {
      throw new BadRequestException(
        'Only a cashier with a branch can open a shift',
      );
    }
    if (await this.findOpenShift(cashier.id)) {
      throw new ConflictException(SHIFT_ALREADY_OPEN_MESSAGE);
    }
    try {
      const shift = await this.shifts.save(
        this.shifts.create({
          branchId: cashier.branchId,
          cashierId: cashier.id,
          openingCash,
          closedAt: null,
        }),
      );
      return toShift(shift);
    } catch (error) {
      if (isUniqueViolation(error, ONE_OPEN_SHIFT_PER_CASHIER_INDEX)) {
        throw new ConflictException(SHIFT_ALREADY_OPEN_MESSAGE);
      }
      throw error;
    }
  }

  async requireOpenShift(cashierId: string): Promise<ShiftEntity> {
    const shift = await this.findOpenShift(cashierId);
    if (!shift) {
      throw new ConflictException(NO_OPEN_SHIFT_MESSAGE);
    }
    return shift;
  }

  private findOpenShift(cashierId: string): Promise<ShiftEntity | null> {
    return this.shifts.findOneBy({ cashierId, closedAt: IsNull() });
  }
}
