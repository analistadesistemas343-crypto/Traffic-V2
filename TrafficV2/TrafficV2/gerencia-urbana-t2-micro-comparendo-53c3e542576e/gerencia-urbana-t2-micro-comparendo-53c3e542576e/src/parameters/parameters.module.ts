import { Module } from '@nestjs/common';
import { ParametersService } from './parameters.service';
import { ParametersController } from './parameters.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  controllers: [ParametersController],
  providers: [ParametersService],
  imports: [
    AuthModule
  ]
})
export class ParametersModule {}
