import { Module } from '@nestjs/common';
import { WhitelistService } from './whitelist.service';
import { WhitelistController } from './whitelist.controller';
import { SecretariasModule } from '../secretarias/secretarias.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Whitelist } from './entities/whitelist.entity';
import { AuthModule } from '../auth/auth.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  controllers: [WhitelistController],
  providers: [WhitelistService],
  imports: [
    TypeOrmModule.forFeature([ Whitelist ]),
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
export class WhitelistModule {}
