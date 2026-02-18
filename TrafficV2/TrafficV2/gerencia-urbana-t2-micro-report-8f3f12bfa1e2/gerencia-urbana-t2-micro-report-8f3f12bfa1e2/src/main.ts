import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { HttpExceptionFilter } from './filters/http-exception-filter.filter';
import compression from 'compression';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('bootstrap');

  app.use(compression());
  // api/user/etc
  app.setGlobalPrefix('api');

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
      transformOptions: {
        enableImplicitConversion: true, // allow conversion underneath
      }
    })
  );
  
  await app.listen(process.env.PORT);
  logger.log(`app running on port ${process.env.PORT}`);
}
bootstrap();
