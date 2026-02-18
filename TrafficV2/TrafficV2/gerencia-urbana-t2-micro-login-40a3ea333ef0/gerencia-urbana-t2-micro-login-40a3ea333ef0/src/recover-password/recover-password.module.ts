import { Module } from '@nestjs/common';
import { RecoverPasswordService } from './recover-password.service';
import { RecoverPasswordController } from './recover-password.controller';
import { AuthModule } from '../auth/auth.module';
import { EmailModule } from '../email/email.module';

@Module({
  controllers: [RecoverPasswordController],
  providers: [RecoverPasswordService],
  imports: [
    AuthModule,
    EmailModule,
  ]
})
export class RecoverPasswordModule {}
