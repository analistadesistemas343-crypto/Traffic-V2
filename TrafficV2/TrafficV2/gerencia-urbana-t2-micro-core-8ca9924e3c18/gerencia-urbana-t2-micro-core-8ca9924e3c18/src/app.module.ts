import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { EnvConfig, JoiValidationSchema } from './config'
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateSubpoenaModule } from './create-subpoena/create-subpoena.module';
import { APP_GUARD } from '@nestjs/core';
import { CertifySubpoenaModule } from './certify-subpoena/certify-subpoena.module';
import { InfractorModule } from './infractor/infractor.module';
import { MovilizaModule } from './moviliza/moviliza.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from './filters/http-exception-filter.filter';
import { TraceIdMiddleware } from './trace-id/trace-id.middleware';
import { LogsModule } from './logs/logs.module';

@Module({
  imports: [

    // validations of variables of the configuration
    ConfigModule.forRoot({
      load: [ EnvConfig ],
      validationSchema: JoiValidationSchema,
      isGlobal: true,
    }),

    // Configuration of databases
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.HOST_DB,
      port: +process.env.PORT_DB,
      database: process.env.NAME_DB,
      username: process.env.USER_DB,
      password: process.env.PASSWORD_DB,
      autoLoadEntities: true,
      synchronize: process.env.ENV === 'dev'? true: false,
      schema: process.env.SCHEMA_NAME,
      retryDelay: 3000,
      retryAttempts: 10
    }),

    // validate to applications from brute-force attacks is rate-limiting in login
    ThrottlerModule.forRoot([
      {
        ttl: 60,
        limit: 600
      }
    ]),

    CreateSubpoenaModule,

    CertifySubpoenaModule,

    InfractorModule,

    MovilizaModule,

    DashboardModule,
    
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
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TraceIdMiddleware).forRoutes('*');
  }
}
