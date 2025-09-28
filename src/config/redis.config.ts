import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RedisConfig {
  constructor(private configService: ConfigService) { }

  get host(): string {
    return this.configService.get('REDIS_HOST', 'localhost');
  }

  get port(): number {
    return this.configService.get('REDIS_PORT', 6379);
  }

  get password(): string | undefined {
    return this.configService.get('REDIS_PASSWORD');
  }

  get url(): string {
    const password = this.password;
    return password
      ? `redis://:${password}@${this.host}:${this.port}`
      : `redis://${this.host}:${this.port}`;
  }
}
