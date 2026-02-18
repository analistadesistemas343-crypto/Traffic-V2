import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { RolesModule } from '../roles/roles.module';
import { UserFiles } from './entities/user_files.entity';
import { HttpModule } from '@nestjs/axios';
import { Secretaries } from './entities/secretaries.entity';
import { SecretariesServiceApi } from '../apis/secretaries.api';
import { EmailModule } from '../email/email.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  imports: [
    TypeOrmModule.forFeature([ User, UserFiles, Secretaries ]),
    RolesModule,
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    EmailModule,
    AuthModule
  ]
})
export class UsersModule {}
