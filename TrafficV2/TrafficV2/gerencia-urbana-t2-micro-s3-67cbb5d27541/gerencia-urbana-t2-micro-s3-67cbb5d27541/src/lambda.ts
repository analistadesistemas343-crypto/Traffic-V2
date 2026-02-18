import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { urlencoded, json } from 'express';

import serverlessExpress from '@vendia/serverless-express';
import { Handler, Context, Callback } from 'aws-lambda';

let server: Handler;

async function bootstrap() {
  
  const app = await NestFactory.create(AppModule, {cors: true});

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
    methods: 'GET, POST, PATCH, DELETE, OPTIONS',
    credentials: true
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    })
  );
  
  await app.init();

  const expressApp = app.getHttpAdapter().getInstance();

  const BINARY_MIME_TYPES = [
    'application/javascript',
    'application/json',
    'application/pdf',
    'application/octet-stream',
    'application/xml',
    'font/eot',
    'font/opentype',
    'font/otf',
    'image/jpeg',
    'image/png',
    'image/svg+xml',
    'text/comma-separated-values',
    'text/css',
    'text/html',
    'text/javascript',
    'text/plain',
    'text/text',
    'text/xml',
]

  return serverlessExpress({ app: expressApp, binaryMimeTypes: BINARY_MIME_TYPES })
}

export const handler: Handler = async ( event: any, context: Context, callback: Callback ) => {
  server = server ?? (await bootstrap())
  return server( event, context, callback );
};