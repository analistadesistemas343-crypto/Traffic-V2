import { Module } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { categoryActionsFront } from './entities/category_actions_front.entity';
import { AuthModule } from '../auth/auth.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  controllers: [CategoriesController],
  providers: [CategoriesService],
  imports: [
    TypeOrmModule.forFeature([categoryActionsFront]),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 50,
    }),
    // AuthModule
  ],
  exports: [
    CategoriesService,
    TypeOrmModule,
  ]
})
export class CategoriesModule {}
