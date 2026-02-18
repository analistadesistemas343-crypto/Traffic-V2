import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { EnvConfig, JoiValidationSchema } from './config'
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { GeneratePdfModule } from './generate-pdf/generate-pdf.module';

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
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 500,
    }),
    GeneratePdfModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    }
  ],
})
export class AppModule {}
