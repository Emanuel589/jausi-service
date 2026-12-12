import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import type { Env } from './config/env.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  // On SIGTERM (docker stop, deploys) close connections and finish cleanly.
  app.enableShutdownHooks();

  const config = app.get(ConfigService<Env, true>);
  // 0.0.0.0 so the app is reachable from outside its container.
  await app.listen(config.get('PORT', { infer: true }), '0.0.0.0');
}
await bootstrap();
