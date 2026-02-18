import { Module } from '@nestjs/common';
import { CreateSubpoenaService } from './create-subpoena.service';
import { CreateSubpoenaController } from './create-subpoena.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subpoena } from './entities/create-subpoena.entity';
import { HttpModule } from '@nestjs/axios';
import { Infraccion } from './entities/infraccione.entity';
import { Camera } from './entities/camera.entity';
import { Secretaria } from './entities/secretaria.entity';
import { AuthModule } from '../auth/auth.module';
import { Rango } from './entities/rango.entity';
import { Whitelist } from './entities/whitelist.entity';


@Module({
  controllers: [CreateSubpoenaController],
  providers: [CreateSubpoenaService],
  imports: [
    TypeOrmModule.forFeature([ Subpoena, Infraccion, Camera, Secretaria, Rango, Whitelist ]),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    AuthModule,
  ],
  exports: [
    TypeOrmModule,
    CreateSubpoenaService
  ]
})
export class CreateSubpoenaModule {}
