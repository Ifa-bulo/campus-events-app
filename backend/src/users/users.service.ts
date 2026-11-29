import { Injectable } from '@nestjs/common';
import { UserRecord } from './user.interface';

/**
 * Assessment project has no database/user repository.
 * This in-memory repository keeps the demo self-contained.
 * Users disappear when the backend process restarts.
 */
@Injectable()
export class UsersService {
  private readonly users: UserRecord[] = [];

  findByEmail(email: string): UserRecord | undefined {
    return this.users.find((user) => user.email === email.toLowerCase());
  }

  findById(id: string): UserRecord | undefined {
    return this.users.find((user) => user.id === id);
  }

  create(email: string, passwordHash: string): UserRecord {
    const user: UserRecord = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      email: email.toLowerCase(),
      passwordHash,
      roles: ['student'],
      refreshHash: null,
      createdAt: new Date().toISOString(),
    };
    this.users.push(user);
    return user;
  }

  async updateRefreshHash(id: string, refreshHash: string | null): Promise<void> {
    const user = this.findById(id);
    if (user) user.refreshHash = refreshHash;
  }

  toSafeUser(user: UserRecord) {
    return { id: user.id, email: user.email, roles: user.roles, createdAt: user.createdAt };
  }
}
