import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModuleOptions } from '@nestjs/jwt';

@Injectable()
export class JwtConfig {
  constructor(private configService: ConfigService) { }

  get accessTokenSecret(): string {
    return this.configService.get('JWT_SECRET');
  }

  get accessTokenExpiresIn(): string {
    return this.configService.get('JWT_EXPIRES_IN', '24h');
  }

  get refreshTokenSecret(): string {
    return this.configService.get('JWT_REFRESH_SECRET');
  }

  get refreshTokenExpiresIn(): string {
    return this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d');
  }

  get accessTokenOptions(): JwtModuleOptions {
    return {
      secret: this.accessTokenSecret,
      signOptions: {
        expiresIn: this.accessTokenExpiresIn,
      },
    };
  }

  get refreshTokenOptions(): JwtModuleOptions {
    return {
      secret: this.refreshTokenSecret,
      signOptions: {
        expiresIn: this.refreshTokenExpiresIn,
      },
    };
  }
}
