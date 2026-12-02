import type { BusinessSettings } from '@food/shared';
import { Body, Controller, Get, Put } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UpdateBusinessSettingsDto } from './dto/update-business-settings.dto.js';
import { SettingsService } from './settings.service.js';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  get(): Promise<BusinessSettings> {
    return this.settings.get();
  }

  @Put()
  @Roles('Owner')
  update(@Body() body: UpdateBusinessSettingsDto): Promise<BusinessSettings> {
    return this.settings.update(body);
  }
}
