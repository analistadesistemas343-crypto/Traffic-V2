import { Module } from '@nestjs/common';
import { CamerasService } from './cameras.service';
import { CamerasController } from './cameras.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Camera } from './entities/camera.entity';
import { AuthModule } from '../auth/auth.module';
import { HttpModule } from '@nestjs/axios';
import { SecretariasModule } from '../secretarias/secretarias.module';
import { User } from '../auth/entities/user.entity';

@Module({
  controllers: [CamerasController],
  providers: [CamerasService],
  imports: [
    TypeOrmModule.forFeature([ Camera, User ]),
    SecretariasModule,
    AuthModule,
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
  ],
  exports: [
    TypeOrmModule
  ]
})
export class CamerasModule {}
