export interface AccessTokenPayload {
  sub: string;
  email: string;
  roles: string[];
}
export interface RefreshTokenPayload {
  sub: string;
}
export interface AuthenticatedUser {
  id: string;
  email: string;
  roles: string[];
}
