import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';
import { CategoriesModule } from '../categories/categories.module';
import { Actions } from './entities/action.entity';
import { Secretaries } from './entities/secretaries.entity';
import { categoryActionsFront } from './entities/category_actions_front.entity';


@Module({
  imports: [
    ConfigModule,
    CategoriesModule,
    TypeOrmModule.forFeature([ User, Role, Actions, Secretaries, categoryActionsFront ]),
    PassportModule.register({ defaultStrategy: 'jwt' }),

    JwtModule.registerAsync({
      imports: [ ConfigModule ],
      inject: [ ConfigService ],
      useFactory: ( configService: ConfigService ) => {
        return {
          secret: configService.get('JWT_SECRET'),
          signOptions: {
            expiresIn: '12h',
            algorithm: 'RS256',
          }
        }
      }
    })
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [
    JwtStrategy,
    PassportModule,
    JwtModule,
    TypeOrmModule,
    AuthService
  ]
})
export class AuthModule {}
