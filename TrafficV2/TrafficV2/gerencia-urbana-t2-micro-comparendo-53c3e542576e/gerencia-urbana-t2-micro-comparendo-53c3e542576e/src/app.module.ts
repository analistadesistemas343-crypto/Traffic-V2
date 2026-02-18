import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { EnvConfig, JoiValidationSchema } from './config'
import { TypeOrmModule } from '@nestjs/typeorm';
import { SecretariasModule } from './secretarias/secretarias.module';
import { AuthModule } from './auth/auth.module';
import { APP_GUARD, APP_FILTER } from '@nestjs/core';
import { InfraccionesModule } from './infracciones/infracciones.module';
import { WhitelistModule } from './whitelist/whitelist.module';
import { ParametersModule } from './parameters/parameters.module';
import { CamerasModule } from './cameras/cameras.module';
import { RangosModule } from './rangos/rangos.module';
import { ConsultasModule } from './consultas/consultas.module';
import { HttpExceptionFilter } from './filters/http-exception-filter.filter';
import { LogsModule } from './logs/logs.module';
import { TraceIdMiddleware } from './trace-id/trace-id.middleware';

@Module({
  imports: [

    // validations of variables of the configuration
    ConfigModule.forRoot({
      load: [ EnvConfig ],
      validationSchema: JoiValidationSchema,
      isGlobal: true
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
      // logging: true,
      schema: process.env.SCHEMA_NAME,
      retryDelay: 3000,
      retryAttempts: 10
    }),

    // validate to applications from brute-force attacks is rate-limiting in login
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 600,
    }),


    SecretariasModule,

    AuthModule,

    InfraccionesModule,

    WhitelistModule,

    ParametersModule,

    CamerasModule,

    RangosModule,

    ConsultasModule,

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