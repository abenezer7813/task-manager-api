
import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  private readonly logger = new Logger(RequestIdMiddleware.name);

  use(req: Request, res: Response, next: NextFunction) {
    const requestId = randomUUID();

    (req as Request & { requestId: string }).requestId = requestId;

    res.setHeader('X-Request-ID', requestId);

    this.logger.log(`${requestId} ${req.method} ${req.originalUrl}`);

    next();
  }
}
