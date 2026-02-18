import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { LoginUserDto } from './dto/login.dto';
import { handleDbException } from '../helpers/funtions';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcryptjs from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { Role } from '../roles/entities/role.entity';
import * as _ from 'lodash';
import { categoryActionsFront } from '../categories/entities/category_actions_front.entity';

@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(categoryActionsFront)
    private readonly actionsFrontendRepository: Repository<categoryActionsFront>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {
    
  }

  async login( loginUserDto: LoginUserDto ) {
    const generalPath = '/traffic'
    const { email, password } = loginUserDto;

    const user = await this.userRepository.findOne({
      where: { email },
      select: { email: true, password_hash: true , id: true },
      relations: {
        role: true,
      }
    });

    if (!user)
    throw new UnauthorizedException(`Intenta nuevamente o comunicate con el administrador del sistema.`)
  
    if ( !bcryptjs.compareSync(password, user.password_hash) ) 
    throw new UnauthorizedException(`Intenta nuevamente o comunicate con el administrador del sistema.`);

    const token = this.getJwtToken({ id: user.id, email: user.email});

    const roleF = new Role();
    roleF.id = user.role.id
    const { id, status, actions, name }: any = await this.roleRepository.findOne({
      where: roleF,
      relations: {
        actions: true
      }
    });

    const menu = actions[0].settings.map( async(action: any) => {
      const actionsFilter = action.items.filter( (item: any) => item.selected);
      const settingMenu = await this.actionsFrontendRepository.findOne({
        where: {
          id: action.id
        }
      })

      return {
        path: `${generalPath}/${action.prefix}`,
        title: action.fullName === 'Dashboard' ? `${action.fullName}`: `Modulo de ${action.fullName}`,
        type: 'sub',
        icontype: settingMenu.icon_type,
        collapse: `${action.prefix}`,
        children: settingMenu.sub_paths,
        actions: actionsFilter
      }
      
    })

    const returnMenu = await Promise.all(menu)
    .then(result => result)

    delete user.id;
    delete user.password_hash;

    return {
      ...user,
      menu: returnMenu,
      token
    }
  }

  async checkStatusToken( user: User ) {

    const token = this.getJwtToken({ id: user.id, email: user.email});
    delete user.id;
    delete user.password_hash;

    return {
      ...user,
      token
    }
  }

  private getJwtToken( payload: any ) {
    const privateKey = fs.readFileSync(path.join(__dirname, 'keys', 'rsa.key'), 'utf8')
    const token = this.jwtService.sign( payload, { privateKey: privateKey} );
    return token;
  }
}
