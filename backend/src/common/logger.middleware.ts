import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const startedAt = new Date().toISOString();
    console.log(`[${startedAt}] ${req.method} ${req.originalUrl}`);
    res.on('finish', () => {
      console.log(`[${startedAt}] ${req.method} ${req.originalUrl} -> ${res.statusCode}`);
    });
    next();
  }
}
