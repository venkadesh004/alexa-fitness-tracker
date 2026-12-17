import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Temporary single-user context for local MVP.
 * Replace with an authenticated user resolver before public deployment.
 */
@Injectable()
export class UserContext {
  constructor(private readonly config: ConfigService) {}

  get userId(): string {
    return this.config.get<string>('DEFAULT_USER_ID', 'local-user');
  }

  get defaultHeightCm(): number {
    return Number(this.config.get<string>('DEFAULT_HEIGHT_CM', '170'));
  }

  get timezone(): string {
    return this.config.get<string>('TIMEZONE', 'Asia/Kolkata');
  }
}
