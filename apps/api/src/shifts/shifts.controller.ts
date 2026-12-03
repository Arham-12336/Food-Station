import type { AuthUser, CurrentShiftResponse, Shift } from '@food/shared';
import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { OpenShiftDto } from './dto/open-shift.dto.js';
import { ShiftsService } from './shifts.service.js';

@Controller('shifts')
@Roles('Cashier')
export class ShiftsController {
  constructor(private readonly shifts: ShiftsService) {}

  @Get('current')
  async current(@CurrentUser() user: AuthUser): Promise<CurrentShiftResponse> {
    return { shift: await this.shifts.findCurrent(user.id) };
  }

  @Post()
  open(
    @CurrentUser() user: AuthUser,
    @Body() body: OpenShiftDto,
  ): Promise<Shift> {
    return this.shifts.open(user, body.openingCash);
  }
}
