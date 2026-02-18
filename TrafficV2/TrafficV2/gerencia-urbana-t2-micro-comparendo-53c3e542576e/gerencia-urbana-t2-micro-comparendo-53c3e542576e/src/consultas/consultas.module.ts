import { Module } from '@nestjs/common';
import { ConsultasService } from './consultas.service';
import { ConsultasController } from './consultas.controller';
import { CacheModule } from '@nestjs/cache-manager';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from 'src/auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subpoena } from './entities/create-subpoena.entity';
import { Infraccion } from './entities/infraccione.entity';
import { Camera } from './entities/camera.entity';
import { Secretaria } from './entities/secretaria.entity';
import { Rango } from './entities/rango.entity';
import { Infractor } from './entities/infractor.entity';
import { User } from '../auth/entities/user.entity';

@Module({
  controllers: [ConsultasController],
  providers: [ConsultasService],
  imports: [
    TypeOrmModule.forFeature([ Subpoena, Infraccion, Camera, Secretaria, Rango, Infractor, User ]),
    CacheModule.register({
      store: 'memory',
      ttl: 10 * 60000,
    }),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    AuthModule
  ],
   exports: [
    TypeOrmModule
   ]
})
export class ConsultasModule {}
