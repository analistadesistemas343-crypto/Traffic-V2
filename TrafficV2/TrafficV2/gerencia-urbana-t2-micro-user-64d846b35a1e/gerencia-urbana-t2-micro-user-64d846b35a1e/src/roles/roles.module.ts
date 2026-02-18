import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { Role } from './entities';
import { ActionsModule } from '../actions/actions.module';
import { CategoriesModule } from '../categories/categories.module';
import { RolesActions } from './entities/roles_actions';
import { AuthModule } from '../auth/auth.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  controllers: [RolesController],
  providers: [RolesService],
  imports: [
    TypeOrmModule.forFeature([ Role, RolesActions ]),
    ActionsModule,
    CategoriesModule,
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    AuthModule
  ],
  exports: [
    RolesService,
    TypeOrmModule
  ]
})
export class RolesModule {}
