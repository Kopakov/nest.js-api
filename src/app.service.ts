import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  constructor(private configService: ConfigService) { }

  getAppInfo() {
    return {
      name: 'Corporate API',
      version: '1.0.0',
      description: 'Advanced corporate-level NestJS API',
      environment: this.configService.get('NODE_ENV', 'development'),
      timestamp: new Date().toISOString(),
    };
  }
}
