import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { urlencoded, json } from 'express';
import { HttpExceptionFilter } from './filters/http-exception-filter.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('bootstrap');

  // api/user/etc
  app.setGlobalPrefix('api');

  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));
  
  app.use(helmet());

  // cors to connect from frontend
  // TODO: validate
  app.enableCors({
    origin: process.env.TRAFFIC_V2,
    optionsSuccessStatus: 200,
    methods: 'GET, POST, PATCH, DELETE',
    credentials: true
  });

  app.useGlobalFilters(new HttpExceptionFilter());


  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    })
  );
  
  await app.listen(process.env.PORT);
  logger.log(`app running on port ${process.env.PORT}`);
}
bootstrap();
