import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { EnvConfig, JoiValidationSchema } from './config'
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from './filters/http-exception-filter.filter';
import { SocketSubpoenaModule } from './socket-subpoena/socket-subpoena.module';

@Module({
  imports: [

    // validations of variables of the configuration
    ConfigModule.forRoot({
      load: [ EnvConfig ],
      validationSchema: JoiValidationSchema,
      isGlobal: true,
    }),
    
    // validate to applications from brute-force attacks is rate-limiting in login
    ThrottlerModule.forRoot([
      {
        ttl: 60,
        limit: 600
      }
    ]),

    SocketSubpoenaModule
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
export class AppModule {
}
