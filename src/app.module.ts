import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { databaseOptions } from './config/database.config.js';
import { type Env, validateEnv } from './config/env.js';
import { HealthModule } from './health/health.module.js';
import { TestBackModule } from './test-back/test-back.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Loads .env and validates every variable at startup: a missing or invalid
    // one stops the app with a clear message instead of failing later.
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // Distributed tracing, logs, metrics and errors. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        enabled: config.get('NODE_ENV', { infer: true }) === 'production',
        appKey: config.get('OBSERVE_APP_KEY', { infer: true }),
        appSecret: config.get('OBSERVE_APP_SECRET', { infer: true }),
        serviceId: 'jausi-service',
        http: { ignore: ['/health', '/ready'] },
      }),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        ...databaseOptions({
          DB_HOST: config.get('DB_HOST', { infer: true }),
          DB_PORT: config.get('DB_PORT', { infer: true }),
          DB_NAME: config.get('DB_NAME', { infer: true }),
          DB_USER: config.get('DB_USER', { infer: true }),
          DB_PASSWORD: config.get('DB_PASSWORD', { infer: true }),
        }),
        autoLoadEntities: true, // entities registered with TypeOrmModule.forFeature()
      }),
    }),
    HealthModule,
    TestBackModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Validates every DTO (@Body, @Query) with class-validator (400 on failure).
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true, // drop properties without decorators
        forbidNonWhitelisted: true, // ...and answer 400 when one is sent
        transform: true, // hand the handler a DTO instance with @Transform applied
      }),
    },
  ],
})
export class AppModule {}
