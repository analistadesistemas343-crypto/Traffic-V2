import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from 'helmet';
import { AppModule } from './app.module';
import { ExpressAdapter } from '@nestjs/platform-express';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  const app = await NestFactory.create(AppModule, new ExpressAdapter());

  // api/user/etc
  app.setGlobalPrefix('api');

  app.use(helmet());

  // cors to connect from frontend
  // TODO: validate
  app.enableCors({
    origin: process.env.TRAFFIC_V2,
    methods: 'GET, POST, PATCH, DELETE, OPTIONS',
    credentials: true
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    })
  );

  const config = new DocumentBuilder()
  .setTitle('T2 - Microservicios de administracion de usuarios')
  .setDescription('Microservicios de administracion de usuarios')
  .setVersion('1.0')
  .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  
  await app.listen(process.env.PORT);
  logger.log(`app running on port ${process.env.PORT}`);
}
bootstrap();