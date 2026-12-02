import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common/pipes/index.js';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: [process.env.CLIENT_URL ?? 'http://localhost:4000'], credentials: true },);
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  // app.useGlobalFilters(new GlobalExceptionFilter());
  // app.useGlobalInterceptors(new TimingInterceptor());
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
