import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { EnvConfig, JoiValidationSchema } from './config'
import { UploadModule } from './upload/upload.module';

@Module({
  imports: [

    // validations of variables of the configuration
    ConfigModule.forRoot({
      load: [ EnvConfig ],
      validationSchema: JoiValidationSchema,
    }),

    // validate to applications from brute-force attacks is rate-limiting in login
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 100,
    }),

    UploadModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
