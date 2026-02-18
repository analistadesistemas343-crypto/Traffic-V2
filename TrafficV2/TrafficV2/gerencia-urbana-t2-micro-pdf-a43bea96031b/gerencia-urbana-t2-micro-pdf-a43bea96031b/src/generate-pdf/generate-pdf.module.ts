import { Module } from '@nestjs/common';
import { GeneratePdfService } from './generate-pdf.service';
import { GeneratePdfController } from './generate-pdf.controller';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';

@Module({
  controllers: [GeneratePdfController],
  providers: [GeneratePdfService],
  imports: [
    AuthModule,
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
  ]
})
export class GeneratePdfModule {}
