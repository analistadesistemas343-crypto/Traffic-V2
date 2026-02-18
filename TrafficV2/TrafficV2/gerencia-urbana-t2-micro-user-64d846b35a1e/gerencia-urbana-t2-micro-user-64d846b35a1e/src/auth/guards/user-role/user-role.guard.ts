import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthGuard implements CanActivate {

  constructor(private jwtService: JwtService,
              public configService: ConfigService) {}


  async canActivate(
    context: ExecutionContext,
  ):Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);    
    if (!token) {
      throw new UnauthorizedException('Intenta nuevamente o comunicate con el administrador del sistema.');
    }

    try {
      const publicKey = fs.readFileSync(path.join(__dirname, '..', '..', 'keys', 'rsa.key.pub'), 'utf8');
        const payload = await this.jwtService.verify(
          token,
          {
            publicKey: publicKey,
          }
        );
        // console.log("🚀 ~ file: user-role.guard.ts:35 ~ AuthGuard ~ payload:", payload)
        // 💡 We're assigning the payload to the request object here
        // so that we can access it in our route handlers
        request['user'] = payload;
    } catch {
      throw new UnauthorizedException('Intenta nuevamente o comunicate con el administrador del sistema.');
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
