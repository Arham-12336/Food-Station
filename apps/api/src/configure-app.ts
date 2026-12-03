import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { BillValidationErrorFilter } from './common/bill-validation-error.filter.js';

export const API_PREFIX = 'api';

const TRUSTED_PROXY = 'loopback';

export function configureApp(app: NestExpressApplication): void {
  app.set('trust proxy', TRUSTED_PROXY);
  app.use(cookieParser());
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new BillValidationErrorFilter());
  app.enableShutdownHooks();
}
