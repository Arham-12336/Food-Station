import { BillValidationError } from '@food/shared';
import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';

@Catch(BillValidationError)
export class BillValidationErrorFilter implements ExceptionFilter {
  catch(error: BillValidationError, host: ArgumentsHost): void {
    const badRequest = new BadRequestException(error.message);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(badRequest.getStatus())
      .json(badRequest.getResponse());
  }
}
