import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';


@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // The guard is optional for local/demo use. Set CLASSROOM_API_KEY to enable it.
    const expectedKey = process.env.CLASSROOM_API_KEY;
    if (!expectedKey) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const suppliedKey = request.header('x-api-key');
    if (suppliedKey !== expectedKey) throw new UnauthorizedException('Invalid or missing API key');
    return true;
  }
}
