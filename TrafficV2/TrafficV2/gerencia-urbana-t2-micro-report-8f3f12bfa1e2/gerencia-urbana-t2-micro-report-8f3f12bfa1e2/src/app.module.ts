import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { EnvConfig, JoiValidationSchema } from './config'
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportSubpoenaModule } from './report-subpoena/report-subpoena.module';
import { CreateFilesModule } from './create-files/create-files.module';

@Module({
  imports: [

    // validations of variables of the configuration
    ConfigModule.forRoot({
      load: [ EnvConfig ],
      validationSchema: JoiValidationSchema,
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
      retryAttempts: 10,
      maxQueryExecutionTime: 20,
      // logger: 'debug',
      logging: false,
    }),

    // validate to applications from brute-force attacks is rate-limiting in login
    ThrottlerModule.forRoot([{
      ttl: 60,
      limit: 60,
    }]),

    ReportSubpoenaModule,

    CreateFilesModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
