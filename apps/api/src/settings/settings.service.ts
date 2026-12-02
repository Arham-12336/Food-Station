import type { BusinessSettings } from '@food/shared';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  BUSINESS_SETTINGS_ROW_ID,
  BusinessSettingsEntity,
} from './business-settings.entity.js';
import { UpdateBusinessSettingsDto } from './dto/update-business-settings.dto.js';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(BusinessSettingsEntity)
    private readonly settings: Repository<BusinessSettingsEntity>,
  ) {}

  async get(): Promise<BusinessSettings> {
    const row = await this.settings.findOneByOrFail({
      id: BUSINESS_SETTINGS_ROW_ID,
    });
    return { taxRatePercent: row.taxRatePercent };
  }

  async update(request: UpdateBusinessSettingsDto): Promise<BusinessSettings> {
    await this.settings.update(
      { id: BUSINESS_SETTINGS_ROW_ID },
      { taxRatePercent: request.taxRatePercent },
    );
    return this.get();
  }
}
