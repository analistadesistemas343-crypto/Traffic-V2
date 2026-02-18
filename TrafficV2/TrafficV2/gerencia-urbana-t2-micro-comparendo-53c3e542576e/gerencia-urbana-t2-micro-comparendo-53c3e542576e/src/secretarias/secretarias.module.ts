import { Module } from '@nestjs/common';
import { SecretariasService } from './secretarias.service';
import { SecretariasController } from './secretarias.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Secretaria } from './entities/secretaria.entity';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';

@Module({
  controllers: [SecretariasController],
  providers: [SecretariasService],
  imports: [
    TypeOrmModule.forFeature([ Secretaria ]),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    AuthModule,
  ],
  exports: [
    SecretariasService
  ]
})
export class SecretariasModule {}
