import type { AuthUser } from '@food/shared';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { toAuthUser } from '../users/to-auth-user.js';
import { UsersService } from '../users/users.service.js';
import type { SessionTokenPayload } from './interfaces/session-token-payload.interface.js';
import { hashPassword, verifyPassword } from './password-hashing.js';

const INVALID_CREDENTIALS_MESSAGE = 'Invalid username or password';

@Injectable()
export class AuthService {
  private readonly unknownUserHash = hashPassword('unknown-user-placeholder');

  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async authenticate(username: string, password: string): Promise<AuthUser> {
    const user = await this.users.findActiveByUsername(username);
    const isPasswordValid = await verifyPassword(
      password,
      user?.passwordHash ?? (await this.unknownUserHash),
    );
    if (!user || !isPasswordValid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }
    return toAuthUser(user);
  }

  issueSessionToken(user: AuthUser): Promise<string> {
    const payload: SessionTokenPayload = { sub: user.id };
    return this.jwt.signAsync(payload);
  }

  async resolveSessionUser(token: string): Promise<AuthUser | null> {
    const payload = await this.verifySessionToken(token);
    if (!payload) {
      return null;
    }
    const user = await this.users.findActiveById(payload.sub);
    return user ? toAuthUser(user) : null;
  }

  private async verifySessionToken(
    token: string,
  ): Promise<SessionTokenPayload | null> {
    try {
      return await this.jwt.verifyAsync<SessionTokenPayload>(token);
    } catch {
      return null;
    }
  }
}
