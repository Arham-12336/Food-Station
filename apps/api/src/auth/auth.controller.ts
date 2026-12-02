import { SESSION_COOKIE_NAME, type AuthUser } from '@food/shared';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { CookieOptions, Response } from 'express';
import { Environment } from '../config/environment.js';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { Public } from './decorators/public.decorator.js';
import { LoginDto } from './dto/login.dto.js';
import { buildSessionCookieOptions } from './session-cookie.js';

@Controller('auth')
export class AuthController {
  private readonly cookieOptions: CookieOptions;

  constructor(
    private readonly auth: AuthService,
    config: ConfigService<Environment, true>,
  ) {
    this.cookieOptions = buildSessionCookieOptions(
      config.get('NODE_ENV', { infer: true }),
      config.get('SESSION_TTL_HOURS', { infer: true }),
    );
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthUser> {
    const user = await this.auth.authenticate(body.username, body.password);
    const token = await this.auth.issueSessionToken(user);
    response.cookie(SESSION_COOKIE_NAME, token, this.cookieOptions);
    return user;
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) response: Response): void {
    const { maxAge: _maxAge, ...clearOptions } = this.cookieOptions;
    response.clearCookie(SESSION_COOKIE_NAME, clearOptions);
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser): AuthUser {
    return user;
  }
}
