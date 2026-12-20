import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { PG_POOL } from './database.constants.js';
import { DatabaseService } from './database.service.js';

function createPool(configService: ConfigService): Pool {
  const connectionString = configService.get<string>('DATABASE_URL');

  if (!connectionString) {
    throw new Error('DATABASE_URL is not configured');
  }

  const useSsl =
    configService.get<string>('DATABASE_SSL')?.toLowerCase() === 'true';

  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    ssl: useSsl
      ? {
          rejectUnauthorized:
            configService
              .get<string>('DATABASE_SSL_REJECT_UNAUTHORIZED')
              ?.toLowerCase() !== 'false',
        }
      : undefined,
  });
}

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: PG_POOL,
      inject: [ConfigService],
      useFactory: createPool,
    },
    DatabaseService,
  ],
  exports: [DatabaseService],
})
export class DatabaseModule {}
