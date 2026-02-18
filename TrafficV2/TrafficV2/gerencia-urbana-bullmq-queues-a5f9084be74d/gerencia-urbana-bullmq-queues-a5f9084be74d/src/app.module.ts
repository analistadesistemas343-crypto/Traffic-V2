import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { REDIS_QUEUE_PDF_GENERATOR_NAME } from './utils/constants';
import { ConfigModule } from '@nestjs/config';
import { EnvConfig, JoiValidationSchema } from './config'
import { QueueResourceModule } from './queue-resource/queue-resource.module';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { HttpExceptionFilter } from './filters/http-exception-filter.filter';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { QueueResourceCorsumer } from './queue-resource/queue-resource.consumer';
import { CertifySubpoenaQueueCorsumer } from './certify-subpoena/certify-subpoena.consume';
import { CertifySubpoenaQueueModule } from './certify-subpoena/certify-subpoena.module';
import { LogsModule } from './logs/logs.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [EnvConfig],
      validationSchema: JoiValidationSchema,
      isGlobal: true,
    }),

    BullModule.forRoot({
      redis: {
        host: process.env.PATH_REDIS,
        port: +process.env.PORT_REDIS
      },
      defaultJobOptions: {
        removeOnComplete: true
      }
    }),
 
    BullModule.registerQueue({
      name: "queueSubpoenaPdfCreated",
    },{
      name: "certifySubpoena"
    }),
    QueueResourceModule,
    CertifySubpoenaQueueModule,
    // Configuration of databases
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.HOST_DB,
      port: +process.env.PORT_DB,
      database: process.env.NAME_DB,
      username: process.env.USER_DB,
      password: process.env.PASSWORD_DB,
      autoLoadEntities: true,
      synchronize: process.env.ENV === 'dev' ? true : false,
      schema: process.env.SCHEMA_NAME,
      retryDelay: 3000,
      retryAttempts: 10
    }),

    ThrottlerModule.forRoot([
      {
        ttl: 60,
        limit: 600
      }
    ]),

    // AuthModule
    LogsModule
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    // QueueResourceCorsumer,
    // CertifySubpoenaQueueCorsumer,
  ],
})
export class AppModule { }
