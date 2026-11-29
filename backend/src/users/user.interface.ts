export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  roles: string[];
  refreshHash: string | null;
  createdAt: string;
}
