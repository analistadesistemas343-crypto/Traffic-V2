import { Injectable, NotFoundException, BadRequestException,  } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateRecoverPasswordDto } from './dto/create-recover-password.dto';
import { UpdateRecoverPasswordDto } from './dto/update-recover-password.dto';
import { User } from '../auth/entities/user.entity';
import { DataSource, Repository } from 'typeorm';
import { EmailService } from '../email/email.service';
import { handleDbException } from '../helpers/funtions';
import { AuthService } from '../auth/auth.service';
// import * as bcrypt from 'bcrypt';
import * as cryptoJS from 'crypto-js';
import * as bcryptjs from 'bcryptjs';

@Injectable()
export class RecoverPasswordService {
  private readonly path = `${process.env.TRAFFIC_V2}/#/auth/reset`;

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly emailService:EmailService,
    private readonly authService:AuthService,
    private readonly dataSource: DataSource,
  ) {}

  async findEmail(createRecoverPasswordDto: CreateRecoverPasswordDto) {
    


    try {
      const validEmail = await this.userRepository.findOneBy({email: createRecoverPasswordDto.email});
      console.log(validEmail);
  
      if (!validEmail) {
        return {
          success: true,
          message: 'Correo Enviado - verifica tu email'
        }
      }
      const tokenTemporal = this.authService.getJwtToken({id: validEmail.id, email: validEmail.email});

      const saveTokenTemporal = await this.userRepository.preload({
        id: validEmail.id,
        password_reset_token: tokenTemporal
      });

      if (!saveTokenTemporal) throw new NotFoundException(`The User does not exist`);

      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      await queryRunner.manager.save( saveTokenTemporal );
      await queryRunner.commitTransaction();
      await queryRunner.release();

      const encryptedToken = cryptoJS.AES.encrypt(String(validEmail.id), process.env.KEYCRYPT).toString();
      const encodedToken = encodeURIComponent(encryptedToken);

      await this.emailService.sendUserConfirmation(validEmail.email, validEmail.name, `${this.path}/:${encodedToken}`);
      return {
        success: true,
        message: 'Correo Enviado - verifica tu email'
      }
    } catch (error) {
      handleDbException(error); 
    }



  }

  async resetPassword(id: number, updateRecoverPasswordDto: UpdateRecoverPasswordDto) {
    const saltOrRounds = 10;
    const findUserId = await this.userRepository.findOneBy({id});
    if (!findUserId) throw new NotFoundException('Verifica el usuarios');

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {

      const hash = bcryptjs.hashSync(updateRecoverPasswordDto.password, saltOrRounds);
      const saveNewPasswordHash = await this.userRepository.preload({
        id: findUserId.id,
        password_reset_token: null,
        password_hash: hash
      });

      if (!saveNewPasswordHash) throw new NotFoundException(`The User does not exist`);

      await queryRunner.manager.save( saveNewPasswordHash );
      await queryRunner.commitTransaction();
      await queryRunner.release();

      return;
    } catch (error) {
      console.log("🚀 ~ file: recover-password.service.ts:93 ~ RecoverPasswordService ~ resetPassword ~ error:", error)
      handleDbException(error); 
    }

  }

  async validUrl(id: number) {
    const url = await this.userRepository.findOneBy({id: id});
    if (!url.password_reset_token) {
      return {
        success: false,
        token: url.password_reset_token
      };
    } else {
      return {
        success: true,
        token: url.password_reset_token
      };
    }
  }

}
