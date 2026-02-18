import { Module } from '@nestjs/common';
// import { QueueResourceService } from './queue-resource.service';
// import { QueueResourceController } from './queue-resource.controller';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
// import { QueueResourceCorsumer } from './queue-resource.consumer';
import { BullModule } from '@nestjs/bull';
import { REDIS_QUEUE_PDF_GENERATOR_NAME, REDIS_QUEUE_CERTIFIC_SUBPOENA } from '../utils/constants';
import { CertifySubpoenaQueueController } from './certify-subpoena.controller';
import { CertifySubpoenaQueueService } from './certify-subpoena.service';
import { CertifySubpoenaQueueCorsumer } from './certify-subpoena.consume';


@Module({
  controllers: [CertifySubpoenaQueueController],
  providers: [CertifySubpoenaQueueCorsumer, CertifySubpoenaQueueService],
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    BullModule.registerQueue({
      name: "certifySubpoena"
    }),
    AuthModule,
  ],
  exports: [
    CertifySubpoenaQueueService
  ],
})
export class CertifySubpoenaQueueModule {}
