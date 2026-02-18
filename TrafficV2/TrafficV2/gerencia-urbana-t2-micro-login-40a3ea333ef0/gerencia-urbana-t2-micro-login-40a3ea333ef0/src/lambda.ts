import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from 'helmet';
import { AppModule } from './app.module';

import serverlessExpress from '@vendia/serverless-express';
import { Handler, Context, Callback } from 'aws-lambda';
import { ExpressAdapter } from '@nestjs/platform-express';

let server: Handler;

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
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    })
  );
  
  await app.init();

  const expressApp = app.getHttpAdapter().getInstance();

  return serverlessExpress({ app: expressApp })
}

export const handler: Handler = async ( event: any, context: Context, callback: Callback ) => {
  server = server ?? (await bootstrap())
  return server( event, context, callback );
};