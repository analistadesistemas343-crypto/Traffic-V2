import { Module } from '@nestjs/common';
import { RangosService } from './rangos.service';
import { RangosController } from './rangos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { SecretariasModule } from '../secretarias/secretarias.module';
import { Rango } from './entities/rango.entity';
import { User } from '../auth/entities/user.entity';

@Module({
  controllers: [RangosController],
  providers: [RangosService],
  imports: [
    TypeOrmModule.forFeature([Rango, User]),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    AuthModule,
    SecretariasModule,
  ],
  exports: [
    TypeOrmModule
  ]
})
export class RangosModule {}
