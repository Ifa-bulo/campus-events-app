import {
  ConflictException, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserRecord } from '../users/user.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private get accessSecret() {
    const value = process.env.JWT_ACCESS_SECRET;
    if (!value) throw new Error('JWT_ACCESS_SECRET is required');
    return value;
  }
  private get refreshSecret() {
    const value = process.env.JWT_REFRESH_SECRET;
    if (!value) throw new Error('JWT_REFRESH_SECRET is required');
    return value;
  }

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (this.usersService.findByEmail(email)) {
      throw new ConflictException('Email is already registered');
    }
    const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });
    const user = this.usersService.create(email, passwordHash);
    return { user: this.usersService.toSafeUser(user) };
  }

  async login(dto: LoginDto) {
    const user = this.usersService.findByEmail(dto.email);
    const valid = user ? await argon2.verify(user.passwordHash, dto.password) : false;
    if (!user || !valid) throw new UnauthorizedException('Invalid email or password');
    return this.issueTokenPair(user);
  }

  async refresh(refreshToken: string) {
    let payload: { sub: string };
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.refreshSecret,
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
    const user = this.usersService.findById(payload.sub);
    if (!user?.refreshHash) throw new UnauthorizedException('Refresh token is no longer valid');
    const matches = await argon2.verify(user.refreshHash, refreshToken).catch(() => false);
    if (!matches) throw new UnauthorizedException('Refresh token is no longer valid');
    return this.issueTokenPair(user);
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshHash(userId, null);
    return { message: 'Logged out successfully. Existing access tokens remain valid until expiry.' };
  }

  private async issueTokenPair(user: UserRecord) {
    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, roles: user.roles },
      { secret: this.accessSecret, algorithm: 'HS256', expiresIn: '15m' },
    );
    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id },
      { secret: this.refreshSecret, algorithm: 'HS256', expiresIn: '7d' },
    );
    const refreshHash = await argon2.hash(refreshToken, { type: argon2.argon2id });
    await this.usersService.updateRefreshHash(user.id, refreshHash);
    return {
      user: this.usersService.toSafeUser(user),
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: 900,
    };
  }
}
