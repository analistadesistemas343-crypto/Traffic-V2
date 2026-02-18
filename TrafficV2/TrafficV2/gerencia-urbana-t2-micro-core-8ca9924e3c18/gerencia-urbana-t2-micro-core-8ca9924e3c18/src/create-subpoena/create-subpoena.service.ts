import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, Between, QueryRunner } from 'typeorm';
import { CreateCreateSubpoenaDto } from './dto/create-create-subpoena.dto';
import { UpdateCreateSubpoenaDto } from './dto/update-create-subpoena.dto';
import { Camera } from './entities/camera.entity';
import { Infraccion } from './entities/infraccione.entity';
import { Subpoena } from './entities/create-subpoena.entity';
import { handleDbException, paginateResponse } from '../helpers/funtions';
import { User } from '../auth/entities/user.entity';
import { PaginationDto } from '../common/dto/pagination.dto';
import moment from 'moment-timezone';
import { statesSubpoena, rejectedStatus } from '../utils/constanst';
import { RuntApi } from '../apis/runt.api';
import { HttpService } from '@nestjs/axios';
import { Whitelist } from './entities/whitelist.entity';
import { CERTIFIEDSUBPOENA } from '../certify-subpoena/certify-subpoena.service';
import { UploadServiceApi } from '../apis/upload.api';

@Injectable()
export class CreateSubpoenaService {
  private readonly logger = new Logger('CreateSubpoenaService');
  private readonly http = new HttpService();
  private readonly runtApi = new RuntApi(this.http);
  private readonly uploadService = new UploadServiceApi(this.http);


  constructor(
    @InjectRepository(Camera)
    private readonly cameraRespository: Repository<Camera>,
    @InjectRepository(Infraccion)
    private readonly infractionRespository: Repository<Infraccion>,
    @InjectRepository(Subpoena)
    private readonly subpoenaRespository: Repository<Subpoena>,
    @InjectRepository(User)
    private readonly userRespository: Repository<User>,
    private readonly dataSource: DataSource,
    @InjectRepository(Whitelist)
    private readonly whiteListRespository: Repository<Whitelist>,
  ) {
    
  }

  private readonly steps = ['En proceso', 'Pdf', 'Urls', 'Finalizado', 'Error'];
  private readonly clasesToSteps = ['border border-secondary shadow bg-white rounded', 'border border border-primary text-primary shadow bg-white rounded', 'border border-warning  shadow bg-white rounded', 'border border-success  shadow bg-white rounded', 'border border-danger  shadow bg-white rounded'];

  async create(createCreateSubpoenaDto: CreateCreateSubpoenaDto, user: User) {

    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    const { cameraId, infractionId, files, date, hour_minute ,numberPlate, state = 1, step  } = createCreateSubpoenaDto;

    const validCameraId = await this.cameraRespository.findOneBy({id: cameraId});

    if (!validCameraId ) throw new NotFoundException(`La camara no existe`);
    
    const validInfractionId = await this.infractionRespository.findOneBy({id: infractionId});

    if (!validInfractionId ) throw new NotFoundException(`La infraccion no existe`);
    
    try {

      const findInfractionInfo = await this.infractionRespository.findBy({id: infractionId});

      const actualDate = moment().tz('America/Bogota');
      const differentDays = moment().tz('America/Bogota').subtract(Number(findInfractionInfo[0].interval_days), 'days');

      // Validacion por rango de tiempo del mismo comparendos
      const validationSubpoenas = await this.subpoenaRespository.findAndCount({
        cache: true,
        where: {
          number_plate: numberPlate,
          state: CERTIFIEDSUBPOENA,
          creation_date: Between(
            differentDays,
            actualDate,
          ) as any,
          infraction_id: findInfractionInfo[0]
        }
      })

      if (validationSubpoenas[1] >= 1) {
        throw new BadRequestException(`Rango de fecha menor a ${findInfractionInfo[0].interval_days} días para crear, comparado con esta placa, valide nuevamente.`);
      }

      // Valida si existe la placa en la lista blanca
      const validationWhiteList = await this.findWhiteListByPlate(numberPlate);

      if (validationWhiteList) {
        throw new BadRequestException('Numero de placa en lista blanca');
      }

      const cameraInsert = new Camera();
      const infractionInsert = new Infraccion();
      const userInsert = new User();

      cameraInsert.id = cameraId;
      infractionInsert.id = infractionId;
      userInsert.id = user.id;
      
      const bodySubpoena = {
        number_plate: numberPlate,
        camera_id: cameraInsert,
        infraction_id: infractionInsert,
        user_id: userInsert,
        settings: {
          date,
          hour_minute,
          files
        },
        state,
        step
      }

      const dataToSubpoena =  this.subpoenaRespository.create(bodySubpoena);
      const data = await this.subpoenaRespository.save(dataToSubpoena);

      await queryRunner.commitTransaction();

      return { id: data.id };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(error)
      handleDbException(error);
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(paginationDto: PaginationDto, user?: User | any) {
    const pagination = paginationDto;

    const take = pagination.limit || 10
    const page = pagination.offset || 1;
    const skip = (page - 1) * take;

    delete user.iat;
    delete user.exp;

    const findByIdUser = await this.userRespository.findOne({
      relations: ["role"],
      cache: true,
      where: {
        id: user.id
      }
    })
    
    let whereClouse: any = {
      state: 1,
      user_id: user
    }

    if (findByIdUser.role.name.toLocaleLowerCase().includes("admin")) {
      delete whereClouse.user_id
    }

    try {
          const supboena = await this.subpoenaRespository.
          findAndCount(
            {
              order: { id: "DESC" },
              take: take,
              skip: skip,
              cache: true,
              relations: [ 'user_id', 'infraction_id', 'camera_id', 'camera_id.secretaries_id' ],
              loadEagerRelations: true,
              where: whereClouse
            }
          )
          const keysFromSubpoena = supboena[0].map(r => {
            let [id, number_plate , creation_date ] = Object.keys(r);
            return [id = 'Id', number_plate = 'Placa', 'fecha_infraccion', creation_date ='fecha_creacion', 'Ciudad', 'Infraccion', 'Usuario', 'Estado', 'Step',  'Acciones'];
          })[0];
      
          const dataSource = supboena[0].map(async (subpoena: any) => {
            const dateFormat = moment(subpoena.creation_date).tz('America/Bogota').format('DD/MM/YYYY, hh:mm:ss a');
            const needsRetry = (subpoena.step === 0 || subpoena.step === 4) && subpoena.state === 1;
            return {
              Id: subpoena.id,
              Placa: subpoena.number_plate,
              fecha_infraccion: subpoena.settings.date,
              fecha_creacion: dateFormat,
              Ciudad: subpoena.camera_id.secretaries_id.settings.city,
              Infraccion: subpoena.infraction_id.code,
              Usuario: `${subpoena.user_id.name} ${subpoena.user_id.last_name}`,
              Rango: '',
              Step: this.steps[subpoena.step],
              stepClass: this.clasesToSteps[subpoena.step],
              Estado: statesSubpoena[subpoena.state],
              hora_fecha_infraccion: `${ subpoena.settings.date } ${ subpoena.settings.hour_minute }`,
              infractionDescription: subpoena.infraction_id.description,
              files: subpoena.settings.files,
              needsRetry: needsRetry,
              infractionsInfo : {
                idInfractions: subpoena.infraction_id.id,
                rangeInfractions: subpoena.infraction_id.interval_days
              }
            }
          });
      
          const newDataSource = await Promise.all(dataSource)
          .then(result => result)
      
          supboena[0] = newDataSource as any;
          supboena.push(keysFromSubpoena as any);
      
          return paginateResponse(supboena, page, take);
      
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }


  }

  async findAllRejected(paginationDto: PaginationDto, user?: User | any) {
    const pagination = paginationDto;

    const take = pagination.limit || 10
    const page = pagination.offset || 1;
    const skip = (page - 1) * take;

    delete user.iat;
    delete user.exp;

    const supboena = await this.subpoenaRespository.
    findAndCount(
      {
        order: { id: "DESC" },
        take: take,
        skip: skip,
        cache: true,
        relations: [ 'user_id', 'infraction_id', 'camera_id', 'camera_id.secretaries_id' ],
        where: {
          state: 4,
          user_id:  user
        }
      }
    )

    // rejectedStatus
    const keysFromSubpoena = supboena[0].map(r => {
      let [id, number_plate , creation_date ] = Object.keys(r);
      return [id = 'Id', number_plate = 'Placa', 'fecha_infraccion', creation_date ='fecha_creacion', 'Ciudad', 'Infraccion', 'Usuario', 'Estado', 'Causa_rechazo'];
    })[0];

    const dataSource = supboena[0].map(async (subpoena: any) => {
      const dateFormat = moment(subpoena.creation_date).tz('America/Bogota').format('DD/MM/YYYY, hh:mm:ss a');
      return {
        Id: subpoena.id,
        Placa: subpoena.number_plate,
        fecha_infraccion: subpoena.settings.date,
        fecha_creacion: dateFormat,
        Ciudad: subpoena.camera_id.secretaries_id.settings.city,
        Infraccion: subpoena.infraction_id.code,
        Usuario: `${subpoena.user_id.name} ${subpoena.user_id.last_name}`,
        Estado: statesSubpoena[subpoena.state],
        hora_fecha_infraccion: `${ subpoena.settings.date } ${ subpoena.settings.hour_minute }`,
        infractionDescription: subpoena.infraction_id.description,
        files: subpoena.settings.files,
        infractionsInfo : {
          idInfractions: subpoena.infraction_id.id,
          rangeInfractions: subpoena.infraction_id.interval_days
        },
        statusRecject: subpoena.cause_rejected,
        ['Causa_rechazo']: rejectedStatus[subpoena.cause_rejected]
      }
    });

    const newDataSource = await Promise.all(dataSource)
    .then(result => result)

    supboena[0] = newDataSource as any;
    supboena.push(keysFromSubpoena as any);

    return paginateResponse(supboena, page, take);

  }

  async findOne(id: number) {
    let subpoena = await this.subpoenaRespository.findOne({ 
      where: { id: id },
      cache: true,
      relations: {
        camera_id: true,
        user_id:true
      }
    });
    if (!subpoena) throw new NotFoundException(`The subpoena with id ${id} does not exists`);
    return subpoena;
  }

  async update(id: number, updateCreateSubpoenaDto: UpdateCreateSubpoenaDto, user?: User) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const subpoena = await this.findOne(id);

      // Si se proporciona el usuario, validar que el comparendo pertenezca a su secretaría
      if (user) {
        const userWithSecretary = await this.userRespository.findOne({
          where: { id: user.id },
          relations: ['secretaries']
        });

        if (!userWithSecretary || !userWithSecretary.secretaries) {
          throw new NotFoundException('Usuario no tiene secretaría asignada');
        }

        const secretarieId = userWithSecretary.secretaries.id;

        // Validar que el comparendo pertenezca a la secretaría del usuario
        const subpoenaWithCamera = await this.subpoenaRespository.findOne({
          where: { id: id },
          relations: ['camera_id', 'camera_id.secretaries_id']
        });

        if (!subpoenaWithCamera || subpoenaWithCamera.camera_id.secretaries_id.id !== secretarieId) {
          throw new NotFoundException(`El comparendo con id ${id} no pertenece a tu secretaría`);
        }
      }

      console.log(updateCreateSubpoenaDto);

      const subpoenaUpdated = await this.subpoenaRespository.preload({
        id,
        update_date: new Date() as any,
        number_plate: updateCreateSubpoenaDto?.numberPlate,
        ...updateCreateSubpoenaDto
      });

      if (!subpoenaUpdated) throw new NotFoundException(`The subpoena with ${ id } does not exist`);
      
      await queryRunner.manager.save(subpoenaUpdated);
      await queryRunner.commitTransaction();
      await queryRunner.release();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error(error)
      handleDbException(error);
    }
  }

  async updateUrls(id: number, urls: []) {
    try {
      let subpoena = await this.subpoenaRespository.findOneBy({id});
      
      if ( !subpoena ) throw new NotFoundException(`The subpoena with ${ id } does not exists`);
      
      const newSetting = {
        ...subpoena.settings,
        files: urls
      }

      // try {
        await this.subpoenaRespository
        .createQueryBuilder()
        .update(Subpoena)
        .set({ settings: newSetting })
        .where("id = :id", { id })
        .execute(); 
        return;
      // } catch (error) {
      //   this.logger.error(error)
      //   handleDbException(error);
      // }
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }

  }

  async updateStep(id: number, step: number) {
    try {
      let subpoena = await this.subpoenaRespository.findOneBy({id});
      
      if ( !subpoena ) throw new NotFoundException(`The subpoena with ${ id } does not exists`);

      await this.subpoenaRespository
        .createQueryBuilder()
        .cache(true)
        .update(Subpoena)
        .set({ step })
        .where("id = :id", { id })
        .execute(); 
        return;
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }

  }

  async getTokenRunt() {
    try {
      return await this.runtApi.tokenRunt();
    } catch (error) {
      this.logger.error(`Error get token from runt - ${error}`);
      handleDbException(error);
      return;
    }
  }

  async getInfoRuntPlate(body, token) {
      // console.log("🚀 ~ CreateSubpoenaService ~ getInfoRuntPlate ~ token:", token)
      try {
        return await this.runtApi.consultaRunt(body, token)
      } catch (error) {
        this.logger.error(`Error get token from runt - ${error}`);
        handleDbException(error);
        return;
      }
  }

  async findWhiteListByPlate(plate: string) {
    plate = plate.toUpperCase();
    let whiteListPlate = await this.whiteListRespository.findOneBy({ plate });
    return whiteListPlate;
  }
  
  async updateState(idSubpoena: number, newState: number, cause?: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {

      await this.findOne(idSubpoena);

      const formData = {
        id: idSubpoena,
        update_date: new Date() as any,
        state: newState,
        cause_rejected: cause
      }

      cause ? formData : delete formData.cause_rejected;

      const subpoenaStateUpdated = await this.subpoenaRespository.preload(formData);

      if (!subpoenaStateUpdated) throw new NotFoundException(`The subpoena with ${idSubpoena} does not exist`);

      await queryRunner.manager.save(subpoenaStateUpdated);
      await queryRunner.commitTransaction();
      await queryRunner.release();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error(error)
      handleDbException(error);
    }
  }

  /**
   * Busca comparendos que fallaron o quedaron atascados en el procesamiento
   * Incluye: step = 0 (En proceso) y step = 4 (Error) con state = 1 (Creado)
   */
  async findFailedSubpoenas(paginationDto: PaginationDto, user?: User | any) {
    const pagination = paginationDto;
    const take = pagination.limit || 10;
    const page = pagination.offset || 1;
    const skip = (page - 1) * take;

    delete user?.iat;
    delete user?.exp;

    const findByIdUser = await this.userRespository.findOne({
      relations: ["role"],
      cache: true,
      where: {
        id: user.id
      }
    });

    let whereClause: any = {
      state: 1,
    };

    if (!findByIdUser?.role?.name?.toLocaleLowerCase().includes("admin")) {
      whereClause.user_id = user;
    }

    try {
      const queryBuilder = this.subpoenaRespository.createQueryBuilder('subpoena')
        .leftJoinAndSelect('subpoena.user_id', 'user_id')
        .leftJoinAndSelect('subpoena.infraction_id', 'infraction_id')
        .leftJoinAndSelect('subpoena.camera_id', 'camera_id')
        .leftJoinAndSelect('camera_id.secretaries_id', 'secretaries_id')
        .where('subpoena.state = :state', { state: 1 })
        .andWhere('(subpoena.step = :step0 OR subpoena.step = :step4)', { step0: 0, step4: 4 })
        .orderBy('subpoena.id', 'DESC')
        .take(take)
        .skip(skip);

      if (!findByIdUser?.role?.name?.toLocaleLowerCase().includes("admin")) {
        queryBuilder.andWhere('subpoena.user_id = :userId', { userId: user.id });
      }

      const [subpoenas, total] = await queryBuilder.getManyAndCount();

      const keysFromSubpoena = ['Id', 'Placa', 'fecha_infraccion', 'fecha_creacion', 'Ciudad', 'Infraccion', 'Usuario', 'Estado', 'Step', 'Acciones'];

      const dataSource = subpoenas.map(async (subpoena: any) => {
        const dateFormat = moment(subpoena.creation_date).tz('America/Bogota').format('DD/MM/YYYY, hh:mm:ss a');
        return {
          Id: subpoena.id,
          Placa: subpoena.number_plate,
          fecha_infraccion: subpoena.settings.date,
          fecha_creacion: dateFormat,
          Ciudad: subpoena.camera_id.secretaries_id.settings.city,
          Infraccion: subpoena.infraction_id.code,
          Usuario: `${subpoena.user_id.name} ${subpoena.user_id.last_name}`,
          Rango: '',
          Step: this.steps[subpoena.step],
          stepClass: this.clasesToSteps[subpoena.step],
          Estado: statesSubpoena[subpoena.state],
          hora_fecha_infraccion: `${subpoena.settings.date} ${subpoena.settings.hour_minute}`,
          infractionDescription: subpoena.infraction_id.description,
          files: subpoena.settings.files,
          infractionsInfo: {
            idInfractions: subpoena.infraction_id.id,
            rangeInfractions: subpoena.infraction_id.interval_days
          }
        };
      });

      const newDataSource = await Promise.all(dataSource)
        .then(result => result);

      const resultArray = [newDataSource, total];
      resultArray.push(keysFromSubpoena as any);

      return paginateResponse(resultArray, page, take);
    } catch (error) {
      this.logger.error(error);
      handleDbException(error);
    }
  }

  /**
   * Reintenta un comparendo fallido o atascado enviándolo nuevamente a la cola
   * Permite retry de comparendos con step = 0 (En proceso) o step = 4 (Error)
   */
  async retrySubpoena(id: number, token: string) {
    try {
      const subpoena = await this.subpoenaRespository.findOne({
        where: { id },
        relations: [
          'camera_id', 
          'camera_id.secretaries_id', 
          'infraction_id', 
          'user_id'
        ]
      });

      if (!subpoena) {
        throw new NotFoundException(`El comparendo con id ${id} no existe`);
      }

      if (subpoena.step !== 0 && subpoena.step !== 4) {
        throw new BadRequestException(`El comparendo con id ${id} no está en estado de error o en proceso (step debe ser 0 o 4). Step actual: ${subpoena.step}`);
      }

      if (subpoena.state !== 1) {
        throw new BadRequestException(`El comparendo con id ${id} no está en estado creado (state debe ser 1)`);
      }

      if (!subpoena.camera_id) {
        throw new BadRequestException(`El comparendo con id ${id} no tiene cámara asociada`);
      }

      if (!subpoena.camera_id.secretaries_id) {
        throw new BadRequestException(`La cámara del comparendo ${id} no tiene secretaría asociada`);
      }

      if (!subpoena.infraction_id) {
        throw new BadRequestException(`El comparendo con id ${id} no tiene infracción asociada`);
      }

      const settings = subpoena.settings as any;
      const urlS3 = settings?.files || [];
      
      const cameraSettings = subpoena.camera_id.settings as any;
      const secretariaSettings = subpoena.camera_id.secretaries_id.settings as any;
      
      const dateStr = settings?.date || '';
      const hourMinute = settings?.hour_minute || '';
      const fecha = `${dateStr} ${hourMinute}`;

      const configCamera = {
        address: cameraSettings?.address || '',
        localidad: cameraSettings?.localidad || '',
        pri_via: cameraSettings?.pri_via || '',
        pri_tipo_via: cameraSettings?.pri_tipo_via || '',
        sec_via: cameraSettings?.sec_via || '',
        sec_tipo_via: cameraSettings?.sec_tipo_via || ''
      };

      const secretarieConfig = {
        name: subpoena.camera_id.secretaries_id.name || '',
        address: subpoena.camera_id.secretaries_id.address || '',
        phone: subpoena.camera_id.secretaries_id.phone || '',
        settings: secretariaSettings || {}
      };

      let logoheaders = [];
      if (secretariaSettings?.files && Array.isArray(secretariaSettings.files)) {
        this.logger.log(`Obteniendo ${secretariaSettings.files.length} logoheaders desde S3...`);
        
        for (const file of secretariaSettings.files) {
          try {
            if (file.path) {
              const s3ServiceUrl = process.env.API_UPLOAD || process.env.API_S3;
              if (!s3ServiceUrl) {
                this.logger.warn('La URL del servicio de upload (API_UPLOAD) no está configurada');
                logoheaders.push({
                  type: file.type || 'logo',
                  file_type: file.file_type || 'image/png',
                  fileBase64: `data:${file.file_type || 'image/png'};base64,`
                });
                continue;
              }

              const pathParts = file.path.split('/');
              if (pathParts.length < 6) {
                this.logger.warn(`Path inválido para extraer folderS3: ${file.path}`);
                logoheaders.push({
                  type: file.type || 'logo',
                  file_type: file.file_type || 'image/png',
                  fileBase64: `data:${file.file_type || 'image/png'};base64,`
                });
                continue;
              }

              const folderS3 = `${pathParts[3]}/${pathParts[4]}/${pathParts[5]}`;
              const fileType = file.file_type || 'image/png';

              this.logger.log(`Obteniendo imagen desde S3: ${folderS3}`);
              const params = {
                file_type: fileType,
                folderS3: folderS3
              };

              const fileBase64 = await this.uploadService.getImages(params, token);
              let objectURL = `data:${fileType};base64,` + fileBase64.base64;

              if (!fileBase64?.base64 || !objectURL) {
                this.logger.error(`El servicio de upload no retornó el base64 para: ${folderS3}`);
                logoheaders.push({
                  type: file.type || 'logo',
                  file_type: fileType,
                  fileBase64: `data:${fileType};base64,`
                });
                continue;
              }

              logoheaders.push({
                type: file.type || 'logo',
                file_type: fileType,
                fileBase64: objectURL
              });
            } else {
              logoheaders.push({
                type: file.type || 'logo',
                file_type: file.file_type || 'image/png',
                fileBase64: `data:${file.file_type || 'image/png'};base64,`
              });
            }
          } catch (error: any) {
            this.logger.error(`Error al procesar logoheader: ${file.path || 'sin path'} - ${error.message}`);
            logoheaders.push({
              type: file.type || 'logo',
              file_type: file.file_type || 'image/png',
              fileBase64: `data:${file.file_type || 'image/png'};base64,`
            });
          }
        }
        
        this.logger.log(`Logoheaders procesados: ${logoheaders.length}`);
      }

      const ciudad = secretariaSettings?.city || '';
      const codeInfraction = subpoena.infraction_id.code || '';
      const idComparendoFolderS3 = subpoena.id.toString();

      let evidencias = [];
      if (Array.isArray(urlS3)) {
        evidencias = urlS3.map((item: any) => {
          if (typeof item === 'string') {
            return item;
          }
          return item.path || item.url || item;
        });
      }

      let fechaFormatted = '';
      if (settings?.date && settings?.hour_minute) {
        let dateStr = settings.date;
        let timeStr = settings.hour_minute;
        
        if (dateStr.includes('/')) {
          const [day, month, year] = dateStr.split('/');
          dateStr = `${year}-${month}-${day}`;
        }
        
        if (!timeStr.toUpperCase().includes('AM') && !timeStr.toUpperCase().includes('PM')) {
          const [hours, minutes] = timeStr.split(':');
          const hour = Number.parseInt(hours, 10);
          if (hour >= 12) {
            const pmHour = hour === 12 ? 12 : hour - 12;
            timeStr = `${pmHour.toString().padStart(2, '0')}:${minutes} PM`;
          } else {
            const amHour = hour === 0 ? 12 : hour;
            timeStr = `${amHour.toString().padStart(2, '0')}:${minutes} AM`;
          }
        }
        
        fechaFormatted = `${dateStr} ${timeStr}`;
      }
      
      const bodyForQueue = {
        body: {
          idComparendo: subpoena.id.toString(),
          urlS3: urlS3,
          token: token,
          numberPlate: subpoena.number_plate,
          date: settings?.date,
          hour_minute: settings?.hour_minute,
          cameraId: subpoena.camera_id.id,
          infractionId: subpoena.infraction_id.id,
          logoheaders: logoheaders,
          fecha: fechaFormatted || fecha,
          placa: subpoena.number_plate,
          ciudad: ciudad,
          configCamera: configCamera,
          codeInfraction: codeInfraction,
          evidencias: evidencias,
          secretarieConfig: secretarieConfig,
          idComparendoFolderS3: idComparendoFolderS3
        }
      };

      const queueServiceUrl = process.env.API_QUEUES;
      
      if (!queueServiceUrl) {
        throw new BadRequestException('La URL del servicio de colas no está configurada (API_QUEUE o API_QUEUES)');
      }

      const response = await this.http.axiosRef.post(
        `${queueServiceUrl}/queue/subpoena/create`,
        bodyForQueue,
        {
          headers: {
            Authorization: token
          }
        }
      );

      this.logger.log(`Comparendo ${id} reenviado a la cola exitosamente`);

      return {
        success: true,
        message: `Comparendo ${id} reenviado a la cola exitosamente`,
        data: response.data
      };
    } catch (error) {
      this.logger.error(`Error al reintentar comparendo ${id}: ${error.message}`);
      handleDbException(error);
    }
  }

  /**
   * Reintenta múltiples comparendos fallidos
   */
  async retryMultipleSubpoenas(ids: number[], token: string) {
    const results = [];
    const errors = [];

    for (const id of ids) {
      try {
        const result = await this.retrySubpoena(id, token);
        results.push({ id, success: true, result });
      } catch (error) {
        errors.push({ id, success: false, error: error.message });
        this.logger.error(`Error al reintentar comparendo ${id}: ${error.message}`);
      }
    }

    return {
      success: results.length > 0,
      total: ids.length,
      successful: results.length,
      failed: errors.length,
      results,
      errors
    };
  }

}
