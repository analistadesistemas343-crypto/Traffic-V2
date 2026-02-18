import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TraceIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: () => void) {
    const traceId = req.headers['x-trace-id'] || uuidv4();
    req.headers['x-trace-id'] = traceId; // Attach trace ID to the request headers
    next();
  }
}
