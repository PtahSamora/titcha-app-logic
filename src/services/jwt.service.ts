import { Injectable } from '@nestjs/common';
import { JwtService as NestJwtService } from '@nestjs/jwt';
import { envConfig } from '../config/env.config';

@Injectable()
export class JwtService {
  constructor(private readonly jwtService: NestJwtService) {}

  sign(payload: any): string {
    return this.jwtService.sign(payload, {
      secret: envConfig.jwtSecret,
      expiresIn: envConfig.jwtExpiration,
    });
  }

  verify(token: string): any {
    try {
      return this.jwtService.verify(token, { secret: envConfig.jwtSecret });
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  decode(token: string): any {
    return this.jwtService.decode(token);
  }
}
