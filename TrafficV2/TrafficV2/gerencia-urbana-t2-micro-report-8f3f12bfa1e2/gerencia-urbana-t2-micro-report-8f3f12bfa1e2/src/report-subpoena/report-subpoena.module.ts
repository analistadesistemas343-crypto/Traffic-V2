import { Module } from '@nestjs/common';
import { ReportSubpoenaService } from './report-subpoena.service';
import { ReportSubpoenaController } from './report-subpoena.controller';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subpoena } from './entities/create-subpoena.entity';
import { Infraccion } from './entities/infraccione.entity';
import { Camera } from './entities/camera.entity';
import { Secretaria } from './entities/secretaria.entity';
import { Rango } from './entities/rango.entity';
import { Infractor } from './entities/infractor.entity';

@Module({
  controllers: [ReportSubpoenaController],
  providers: [ReportSubpoenaService],
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([ Subpoena, Infraccion, Camera, Secretaria, Rango, Infractor ]),
    HttpModule.register({
      timeout: 100000,
      maxRedirects: 500,
    }),
  ]
})
export class ReportSubpoenaModule {}
