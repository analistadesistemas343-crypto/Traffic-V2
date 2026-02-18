import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { CreateSubpoenaModule } from '../create-subpoena/create-subpoena.module';
import { InfractorModule } from '../infractor/infractor.module';
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  controllers: [DashboardController],
  providers: [DashboardService],
  imports: [
    CreateSubpoenaModule,
    InfractorModule,
    AuthModule,
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    CacheModule.register({
      store: 'memory',
      ttl: 5 * 60000,
    }),
  ]
})
export class DashboardModule {}
