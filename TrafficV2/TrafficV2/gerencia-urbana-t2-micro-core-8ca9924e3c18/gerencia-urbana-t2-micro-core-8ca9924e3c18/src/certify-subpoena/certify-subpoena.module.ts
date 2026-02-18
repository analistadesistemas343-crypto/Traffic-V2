import { Module } from '@nestjs/common';
import { CertifySubpoenaService } from './certify-subpoena.service';
import { CertifySubpoenaController } from './certify-subpoena.controller';
import { CreateSubpoenaModule } from '../create-subpoena/create-subpoena.module';
import { AuthModule } from '../auth/auth.module';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subpoena } from '../create-subpoena/entities/create-subpoena.entity';
import { Secretaria } from '../create-subpoena/entities/secretaria.entity';
import { Camera } from '../create-subpoena/entities/camera.entity';
import { Infraccion } from '../create-subpoena/entities/infraccione.entity';
import { InfractorModule } from '../infractor/infractor.module';
import { CacheModule } from '@nestjs/cache-manager';
import { CreateSubpoenaService } from '../create-subpoena/create-subpoena.service';
import { Rango } from 'src/create-subpoena/entities/rango.entity';
import { User } from '../auth/entities/user.entity';

@Module({
  controllers: [CertifySubpoenaController],
  providers: [CertifySubpoenaService],
  imports:[
    AuthModule,
    TypeOrmModule.forFeature([ Subpoena, Infraccion, Camera, Secretaria, Rango, User ]),
    InfractorModule,
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    CacheModule.register({
      store: 'memory',
      ttl: 10 * 60000,
    }),
    CreateSubpoenaModule,
  ],
  exports: [
    CertifySubpoenaService
  ]
})
export class CertifySubpoenaModule {}
