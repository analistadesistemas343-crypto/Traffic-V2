import { Module } from '@nestjs/common';
import { CreateFilesService } from './create-files.service';
import { CreateFilesController } from './create-files.controller';
import { AuthModule } from '../auth/auth.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  controllers: [CreateFilesController],
  providers: [CreateFilesService],
  imports: [
    AuthModule,
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
  ]
})
export class CreateFilesModule {}
