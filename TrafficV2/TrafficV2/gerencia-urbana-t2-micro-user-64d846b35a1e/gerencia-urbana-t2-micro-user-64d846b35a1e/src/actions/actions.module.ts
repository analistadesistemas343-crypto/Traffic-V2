import { Module } from '@nestjs/common';
import { ActionsService } from './actions.service';
import { ActionsController } from './actions.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Actions } from './entities/action.entity';
import { AuthModule } from '../auth/auth.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  controllers: [ActionsController],
  providers: [ActionsService],
  imports: [ 
    TypeOrmModule.forFeature([Actions]),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    AuthModule
  ],
  exports: [
    ActionsService,
    TypeOrmModule
  ]
})
export class ActionsModule {}
