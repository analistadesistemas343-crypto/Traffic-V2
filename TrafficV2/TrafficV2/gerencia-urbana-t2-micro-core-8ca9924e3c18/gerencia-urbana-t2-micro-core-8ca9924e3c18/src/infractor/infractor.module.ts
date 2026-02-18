import { Module } from '@nestjs/common';
import { InfractorService } from './infractor.service';
import { InfractorController } from './infractor.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Infractor } from './entities/infractor.entity';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { CreateSubpoenaModule } from '../create-subpoena/create-subpoena.module';

@Module({
  controllers: [InfractorController],
  providers: [InfractorService],
  imports: [
    TypeOrmModule.forFeature([ Infractor ]),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    AuthModule,
    CreateSubpoenaModule
  ],
  exports: [
    TypeOrmModule,
    InfractorService
  ]
})
export class InfractorModule {}
