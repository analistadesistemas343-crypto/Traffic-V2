import { PassportStrategy } from "@nestjs/passport";
import { InjectRepository } from "@nestjs/typeorm";
import { ExtractJwt, Strategy } from "passport-jwt";
import { User } from '../../users/entities/user.entity';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Injectable, UnauthorizedException } from '@nestjs/common';


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy){
    constructor(
        @InjectRepository( User )
        private readonly userRepository: Repository<User>,
        configService: ConfigService
    ) {
        super({
            secretOrKey: configService.get('JWT_SECRET_PUBLIC'),
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        });
    }

    async validate( payload: any ): Promise<User> {
        const { id } = payload;

        const user = await this.userRepository.findOneBy({ id });

        if ( !user ) 
        throw new UnauthorizedException('Intenta nuevamente o comunicate con el administrador del sistema.');
    
        if ( !user.status )
        throw new UnauthorizedException('El usuario esta inactivo, comunicate con el administrador del sistema.');


        return user;
    }
}