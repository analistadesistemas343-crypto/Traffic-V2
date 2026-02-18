import { Module } from '@nestjs/common';
import { MovilizaService } from './moviliza.service';
import { MovilizaController } from './moviliza.controller';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { CreateSubpoenaModule } from '../create-subpoena/create-subpoena.module';
import { CertifySubpoenaModule } from '../certify-subpoena/certify-subpoena.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subpoena } from '../create-subpoena/entities/create-subpoena.entity';
import { User } from '../auth/entities/user.entity';

@Module({
  controllers: [MovilizaController],
  providers: [MovilizaService],
  imports: [
    TypeOrmModule.forFeature([Subpoena, User]),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    AuthModule,
    CreateSubpoenaModule,
    CertifySubpoenaModule,
  ],
})
export class MovilizaModule {}
