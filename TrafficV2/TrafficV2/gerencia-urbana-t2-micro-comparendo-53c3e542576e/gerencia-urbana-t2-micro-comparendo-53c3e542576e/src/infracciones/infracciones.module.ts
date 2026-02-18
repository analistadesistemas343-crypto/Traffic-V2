import { Module } from '@nestjs/common';
import { InfraccionesService } from './infracciones.service';
import { InfraccionesController } from './infracciones.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Infraccion } from './entities/infraccione.entity';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { Subpoena } from './entities/create-subpoena.entity';

@Module({
  controllers: [InfraccionesController],
  providers: [InfraccionesService],
  imports: [
    TypeOrmModule.forFeature([ Infraccion, Subpoena ]),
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
export class InfraccionesModule {}
