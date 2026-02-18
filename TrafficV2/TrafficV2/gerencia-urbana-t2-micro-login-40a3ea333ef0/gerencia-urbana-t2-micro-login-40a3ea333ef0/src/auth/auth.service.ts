import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { LoginUserDto } from './dto/login.dto';
import { handleDbException } from '../helpers/funtions';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
// import * as bcrypt from 'bcrypt';
import * as bcryptjs from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
// import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import * as _ from 'lodash';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';
import { categoryActionsFront } from './entities/category_actions_front.entity';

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
    // private readonly configService: ConfigService
  ) {
    
  }

  async login( loginUserDto: LoginUserDto ) {
    const generalPath = '/traffic'
    const { email, password } = loginUserDto;

    const user = await this.userRepository.findOne({
      where: { email },
      select: { email: true, password_hash: true , id: true, certified_as: true, is_agent: true, user_who_certificate_date: true, name: true, last_name: true  },
      relations: ['role', 'certified_as'] 
    });

    if (!user)
    throw new UnauthorizedException(`login not valid`)
  
    if ( !bcryptjs.compareSync(password, user.password_hash) ) 
    throw new UnauthorizedException(`login not valid`);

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
      
      let sub_pathsNew: any;
      const actionsFilter = action.items.filter( (item: any) => item.selected);
      const settingMenu = await this.actionsFrontendRepository.findOne({
        where: {
          id: action.id
        }
      });

      const test = action.items.filter(item => item.prefix === "routes")
      if ( test.length <= 0 ) {
        sub_pathsNew = settingMenu.sub_paths
      } else {
        sub_pathsNew = action.items.filter(item => item.prefix === "routes")[0].items.filter( (item: any) => item.selected)
      }

      settingMenu.name_sidebar
      const buildReponse = {
        path: `${generalPath}/${action.prefix}`,
        title: settingMenu.name_sidebar,
        type: settingMenu.type_path,
        icontype: settingMenu.icon_type,
        collapse: `${action.prefix}`,
        children: sub_pathsNew,
        actions: actionsFilter,
        order_id: settingMenu.order_front
      }
      
      settingMenu.sub_paths ? buildReponse.children : delete buildReponse.children;

      return buildReponse;
    })

    const returnMenu = await Promise.all(menu)
    .then(result => result)
    
    delete user.id;
    delete user.password_hash;
    
    return {
      ...user,
      menu: _.orderBy(returnMenu, 'order_id', 'asc'),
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

  public getJwtToken( payload: any ) {
    const privateKey = fs.readFileSync(path.join(__dirname, 'keys', 'rsa.key'), 'utf8')
    const token = this.jwtService.sign( payload, { privateKey: privateKey} );
    return token;
  }
}
