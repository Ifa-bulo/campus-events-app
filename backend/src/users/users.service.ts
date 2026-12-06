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
    const normalizedEmail = email.toLowerCase();
    // Stable IDs make the assessment's example event ownership records testable.
    const demoIds: Record<string, string> = {
      'admin@campus.test': 'user-1',
      'organizer10@campus.test': 'user-10',
      'organizer20@campus.test': 'user-20',
      'student@campus.test': 'user-30',
    };
    // Role assignment is server-side, local-only configuration; it is disabled in production.
    const assignments = process.env.NODE_ENV === 'production'
      ? []
      : (process.env.DEMO_ROLE_ASSIGNMENTS ?? '').split(',').map((entry) => entry.trim()).filter(Boolean);
    const configuredRole = assignments
      .find((entry) => entry.split(':')[0]?.toLowerCase() === normalizedEmail)
      ?.split(':')[1]?.toUpperCase();
    const role = ['ADMIN', 'ORGANIZER', 'STUDENT'].includes(configuredRole ?? '')
      ? configuredRole!
      : 'STUDENT';

    const user: UserRecord = {
      id: demoIds[normalizedEmail] ?? `usr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      email: normalizedEmail,
      passwordHash,
      roles: [role],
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
