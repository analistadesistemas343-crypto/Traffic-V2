import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from '../roles/entities/role.entity';
import { Repository, DataSource } from 'typeorm';
import { User } from './entities/user.entity';
import { PaginationDto } from '../common/dto/pagination.dto';
import { paginateResponse, handleDbException } from '../helpers/funtions';
import { UserFiles } from './entities/user_files.entity';
import { RolesService } from '../roles/roles.service';
import { InserUrlsDto } from './dto/insert-urls-user.dto';
import { HttpService } from '@nestjs/axios';
import { catchError, firstValueFrom, of as observableOf } from 'rxjs';
import { AxiosError } from 'axios';
import { SecretariesServiceApi } from '../apis/secretaries.api';
import { Secretaries } from './entities/secretaries.entity';
import { EmailService } from '../email/email.service';
import * as bcryptjs from 'bcryptjs';


@Injectable()
export class UsersService {
  private readonly logger = new Logger('UserService');
  private http = new HttpService();
  private secretarieService = new SecretariesServiceApi(this.http);


  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserFiles)
    private readonly userFileRespository: Repository<UserFiles>,
    private readonly roleService: RolesService,
    private readonly httpService: HttpService,
    private readonly dataSource: DataSource,
    private readonly emailService:EmailService
  ) {

  }

  async create(createUserDto: CreateUserDto, token: string) {
    this.logger.debug('Init to create a user')

    const { role_id, secretarie_id, identification_number, certified_as, files,...rest } = createUserDto;
    this.logger.debug('Informacion para crear usuarios :', createUserDto);

    let chars = "0123456789abcdefghijklmnopqrstuvwxyz!@#$%^&*()ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let passwordLength = 12;
    let password = "";

    const saltOrRounds = 10;

    try {
      let validationUserIdNumber = await this.userRepository.findOneBy({ identification_number: +identification_number });
      if (validationUserIdNumber) throw new Error(`El usuario con numero de identificacion ${ identification_number } ya esta registrado en base de datos, valida los datos ingresados.`);

      let validationUserEmail = await this.userRepository.findOneBy({ email: rest.email });
      if (validationUserEmail) throw new Error(`El usuario con el email ${ rest.email } ya esta registrado en base de datos, valida los datos ingresados.`);

      
      let validationUserPlate = await this.userRepository.findOneBy({ agent_plate: rest.agent_plate });
      if (validationUserEmail) throw new Error(`El usuario con la placa de agente ${ rest.agent_plate } ya esta registrada en base de datos, valida los datos ingresados.`);

      for (let i = 0; i <= passwordLength; i++) {
        let randomNumber = Math.floor(Math.random() * chars.length);
        password += chars.substring(randomNumber, randomNumber +1);
      }

      const hash = bcryptjs.hashSync(password, saltOrRounds);

      const validRoleId = await this.roleRepository.findOneBy({
        id: +role_id,
      });

      if (!validRoleId) throw new NotFoundException(`El Rol no existe, valida nuevamente o comunicate con el administrador.`);
      
      const validSecretarieId: any = await firstValueFrom((await this.secretarieService.findSecretarie(secretarie_id, token)).pipe(catchError(() => observableOf(null))));
      
      if (!validSecretarieId) throw new NotFoundException(`La secretaria asignada no existe, valida nuevamente o comunicate con el administrador.`);

      const roleInsert = new Role();
      const secretarieInsert = new Secretaries();
      const userInsert: any = new User();

      roleInsert.id = +role_id;
      secretarieInsert.id = +secretarie_id;

      const userFormCrate: any = {
        identification_number: +identification_number,
        role: roleInsert,
        secretaries: secretarieInsert,
        password_hash: hash,
        certified_until: new Date(),
        ...rest,
      }

      if (certified_as) {
        await this.findOne(+certified_as);
        userInsert.id = certified_as;
        userFormCrate.certified_as = userInsert
      } 

      const user: any = this.userRepository.create(userFormCrate);
      
      const creationUser = await this.userRepository.save(user);
      console.log("🚀 ~ UsersService ~ create ~ creationUser:", creationUser)

      if (creationUser) await this.emailService.sendUserConfirmation(rest.email, rest.name, password)

      if (files) {
        const userFileInsert: any = [];
        files.forEach( async(file: any) => {
          const user = new User();
          user.id = creationUser.id;

          userFileInsert.push( await this.userFileRespository.save({
            path: file.path,
            filetype: file.file_type,
            type: file.type,
            original_file_name: file.original_file_name,
            user
          }));
        });

        await Promise.all( userFileInsert );
      }
      return;
    } catch (error) {
      this.logger.error('Error en createUser :', createUserDto); 
      throw new NotFoundException(error.message);
    }
  }

  async insertUrls( insertUrl: InserUrlsDto, id_user: string ) {

    // await this.findOne(+id_user);

    const { files } = insertUrl;
    // console.log("🚀 ~ file: users.service.ts:98 ~ UsersService ~ insertUrls ~ files:", files)
    const userFileInsert: any = [];


    files.forEach( async(file: any) => {
      const user = new User();
      user.identification_number = +id_user;

      userFileInsert.push( await this.userFileRespository.save({
        path: file.path,
        filetype: file.file_type,
        type: file.type,
        user
      }));
    });

    // console.log(userFileInsert);
    await Promise.all( userFileInsert );
    
    return;
  }

  async findAll(paginationDto: PaginationDto) {
    const pagination = paginationDto;

    const take = pagination.limit || 10
    const page = pagination.offset || 1;
    const skip = (page - 1) * take;

    const users = await this.userRepository.findAndCount(
      {
        order: { id: "DESC" },
        take: take,
        skip: skip,
        relations: ['role', 'secretaries', 'certified_as']
      }
    )

    const keysFromUser = users[0].map(r => {
      let [ id, name, last_name, identification, email, status, certified_until, role, ...rest ] = Object.keys(r);
      return [id = 'Id', name='Nombre Completo', identification='Identificacion', email= 'Email', role = 'Rol', certified_until = 'Creado', status ='Activo','Acciones'];
    })[0];

    const dataSource = users[0].map(async(user)=> {
      // TODO: revisar este :any si afecta en algo con el get de todos files
      const user_data: any = new User();

      user_data.id = user.id;
      const userFile = await this.userFileRespository.find({
        where: {
          user: user_data
        }
      });

      const filterText = userFile.map(({path,filetype, original_file_name, ...rest}) => {
        return {
          ...rest,
          path: path,
          filetype: filetype,
          filename: `${path.split('/')[4]}`,
          folderS3: `${path.split('/')[3]}/${path.split('/')[4]}/${path.split('/')[5]}`,
          original_file_name:  original_file_name
        }
      });

      return {
        Id: user.id,
        Nombre_Completo: `${ user.name } ${ user.last_name }`,
        Identificacion_type: user.identification_type,
        Identificacion: user.identification_number,
        Email: user.email,
        Rol: user.role.name,
        Rol_id: user.role.id,
        Secretarie: user.secretaries.name,
        Secretarie_id: user.secretaries.id,
        Creado: user.certified_until,
        Estatus: user.status ? 'Activo': 'Inactivo',
        Activo: user.status,
        Es_agente: user.is_agent,
        files: filterText,
        nombre_apellido: {
          name: user.name,
          last_name: user.last_name,
        },
        agent_plate: user.agent_plate,
        who_cerificate: user.who_cerificate,
        user_who_certificate_date: user.user_who_certificate_date,
        certified_as: user.certified_as
      }
    });
    const newDataSource = await Promise.all(dataSource)
    .then(result => result);

    users[0] = newDataSource as any;
    users.push(keysFromUser as any);

    return paginateResponse(users, page, take)
  }

  async findOne(id: number) {
    const parseId: any = String(id);
    let user = await this.userRepository.findOneBy({ id: parseId });

    if ( !user ) throw new NotFoundException(`El usuario con el id ${ id } no existe`);
    
    return user;
  }

  async findOneValidateParams(parameter: any, params: string) {
    const findUser: any = {}

    const filter = {
      'identification_number': {
        execute : () => findUser.identification_number = +parameter
      },
      'email': {
        execute : () => findUser.email = parameter
      },
      'agent_plate': {
        execute : () => findUser.agent_plate = +parameter
      }
    }

    
    filter[params].execute();

    let queryFind = await this.userRepository.findOneBy(findUser);
    
    return queryFind;
  }

  async update(id: number, updateUserDto: UpdateUserDto, token: string) {
    
    const { role_id, files, certified_as, secretarie_id, identification_number, newFiles, ...rest } = updateUserDto;

    
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.findOne(+id);

      const roledb = await this.roleService.findOne(+role_id);
  
      if (secretarie_id) {
        const validSecretarieId: any = await firstValueFrom(await (await this.secretarieService.findSecretarie(secretarie_id, token)).pipe(catchError(() => observableOf(null))));
        
        if (!validSecretarieId) throw new NotFoundException(`La secretaria asignada no existe, valida nuevamente`);
      }
  
      if (certified_as) {
        await this.findOne(+certified_as);
      } 
  
      const role = new Role();
      const secretarie = new Secretaries();
      const userInsert: any = new User();
  
      role.id = roledb.id;
      secretarie.id = +secretarie_id;
      userInsert.id = certified_as;
  
      const preloadData: any = {
        id: +id,
        identification_number: +identification_number,
        role,
        secretaries: secretarie,
        certified_as: userInsert,
        ...rest
      }
  
      const userToUpdate = await this.userRepository.preload(preloadData)
  
      if (!userToUpdate) throw new NotFoundException(`El usuario con el id: ${ id }, no existe valida nuevamente`);


      if (newFiles) {
        const userFileInsert: any = [];
        newFiles.forEach( async(file: any) => {
          const user = new User();
          user.id = id;

          userFileInsert.push( await this.userFileRespository.save({
            path: file.path,
            filetype: file.file_type,
            type: file.type,
            original_file_name: file.original_file_name,
            user
          }));
        });
        await Promise.all( userFileInsert );
      }
      
      if (files) {
        // console.log("🚀 ~ file: users.service.ts:249 ~ UsersService ~ update ~ files:", files)
        const updateFile = files.map( async({id, file_type,...rest}: any) => await queryRunner.manager.update(UserFiles,{ id: id }, { filetype:file_type, ...rest }));
        await Promise.all(updateFile)
        .then(result => result);
      }

      await queryRunner.manager.save( userToUpdate );
      await queryRunner.commitTransaction();
      await queryRunner.release();
      return;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error(error)
      // handleDbException(error);
      throw new NotFoundException(error.message);
    }
  }
}
