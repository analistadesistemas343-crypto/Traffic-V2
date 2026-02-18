import { Module } from '@nestjs/common';
import { QueueResourceService } from './queue-resource.service';
import { QueueResourceController } from './queue-resource.controller';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QueueResourceCorsumer } from './queue-resource.consumer';
import { BullModule } from '@nestjs/bull';
import { REDIS_QUEUE_PDF_GENERATOR_NAME } from '../utils/constants';
import { CertifySubpoenaQueueCorsumer } from '../certify-subpoena/certify-subpoena.consume';

@Module({
  controllers: [QueueResourceController],
  providers: [QueueResourceService, QueueResourceCorsumer],
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    BullModule.registerQueue({
      name: "queueSubpoenaPdfCreated",
      // additional configuration
    }),
    AuthModule,
  ],
  exports: [
    QueueResourceService
  ],
})
export class QueueResourceModule {}
