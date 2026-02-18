import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateCameraDto } from './dto/create-camera.dto';
import { UpdateCameraDto } from './dto/update-camera.dto';
import { Camera } from './entities/camera.entity';
import { Repository, DataSource } from 'typeorm';
import { handleDbException, paginateResponse } from '../helpers/funtions';
import { SecretariasService } from '../secretarias/secretarias.service';
import { Secretaria } from '../secretarias/entities/secretaria.entity';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UploadServiceApi } from '../apis/upload.api';
import { HttpService } from '@nestjs/axios';
import { User } from '../auth/entities/user.entity';

@Injectable()
export class CamerasService {
  private readonly logger = new Logger('CamerasService');
  private http = new HttpService();
  private uploadService = new UploadServiceApi(this.http);

  constructor(
    @InjectRepository(Camera)
    private readonly cameraRespository: Repository<Camera>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly secretariaService: SecretariasService,
    private readonly dataSource: DataSource,
  ) {
    
  }
  async create(createCameraDto: CreateCameraDto) {
    const { secretarie_id, ...rest } = createCameraDto;
    try {
      await this.secretariaService.findOne(secretarie_id);
      const secretariaInsert = new Secretaria();

      secretariaInsert.id = secretarie_id;

      const creationCamera = this.cameraRespository.create({
        secretaries_id: secretariaInsert,
        ...rest
      });

      await this.cameraRespository.save(creationCamera);
      return;
    } catch (error) {
      this.logger.error(`Error in creation camera error - ${error}`);
      handleDbException(error);
    }
  }

  async findAll(paginationDto: PaginationDto, user: User) {
    const pagination = paginationDto;

    const take = pagination.limit || 10
    const page = pagination.offset || 1;
    const skip = (page - 1) * take;

    // Obtener el usuario completo con sus relaciones para acceder a la secretaría
    const userWithSecretary = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['secretaries']
    });

    if (!userWithSecretary || !userWithSecretary.secretaries) {
      throw new NotFoundException('Usuario no tiene secretaría asignada');
    }

    const secretarieId = userWithSecretary.secretaries.id;

    const cameras = await this.cameraRespository.findAndCount({
      order: { id: "ASC" },
      take: take,
      skip: skip,
      relations: {
        secretaries_id: true
      },
      where: {
        secretaries_id: {
          id: secretarieId
        }
      }
    });

    const keysFromCmeras = cameras[0].map(r => {
      let [id, code, name, url, status, type_status, velMax, creation_date] = Object.keys(r);
      return [id = 'Id', code ='Codigo', name ='Nombre', url= 'Url', status= 'Estado', type_status = 'Tipo_Estado', velMax = 'Vel_max','Ciudad',  creation_date = 'FechaCreacion', 'Acciones'];
    })[0];

    const dataSource = cameras[0].map(async (camera) => {
      return {
        Id: camera.id,
        Codigo: camera.code,
        Nombre: camera.name,
        Url: camera.url,
        Estado: camera.status,
        Estatus: camera.status? 'Activo': 'Inactivo',
        Tipo_Estado: camera.type_status,
        Vel_max: camera.velMax,
        secretarie_id: camera.secretaries_id.id,
        Ciudad: camera.secretaries_id.settings.city,
        FechaCreacion: camera.creation_date,
        settings: camera.settings,
      }
    });

    const newDataSource = await Promise.all(dataSource)
    .then(result => result)

    cameras[0] = newDataSource as any;
    cameras.push(keysFromCmeras as any);

    return paginateResponse(cameras, page, take);
  }

  async findOne(id: number, user: User) {
    // Obtener el usuario completo con sus relaciones para acceder a la secretaría
    const userWithSecretary = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['secretaries']
    });

    if (!userWithSecretary || !userWithSecretary.secretaries) {
      throw new NotFoundException('Usuario no tiene secretaría asignada');
    }

    const secretarieId = userWithSecretary.secretaries.id;

    let camera = await this.cameraRespository.findOne({
      where: {
        id: id,
        secretaries_id: {
          id: secretarieId
        }
      },
      relations: ['secretaries_id']
    });

    if (!camera) throw new NotFoundException(`The Camera with id ${id} does not exists or does not belong to your secretaria`);
    return camera;
  }

  async update(id: number, updateCameraDto: UpdateCameraDto, user: User) {
    const { secretarie_id, settings, ...rest } = updateCameraDto;
    
    // Obtener el usuario completo con sus relaciones para acceder a la secretaría
    const userWithSecretary = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['secretaries']
    });

    if (!userWithSecretary || !userWithSecretary.secretaries) {
      throw new NotFoundException('Usuario no tiene secretaría asignada');
    }

    const userSecretarieId = userWithSecretary.secretaries.id;

    // Validar que la secretaría que se está asignando sea la misma del usuario
    if (secretarie_id && secretarie_id !== userSecretarieId) {
      throw new NotFoundException('No puedes asignar una cámara a una secretaría diferente a la tuya');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
      const cameras = await this.findOne(id, user);

      const newSettings = {
        ...cameras.settings,
        ...settings
      }

      const validCamera = await this.secretariaService.findOne(userSecretarieId);
      if (!validCamera) throw new NotFoundException(`The secretarie does not exist`);
      
      const secretarie = new Secretaria();
      secretarie.id = userSecretarieId;

      const cameraUpdated = await this.cameraRespository.preload({
        id,
        settings: newSettings,
        secretaries_id: secretarie,
        update_date: new Date() as any,
        ...rest
      });

      if (!cameraUpdated) throw new NotFoundException(`The Camera does not exist`);

      try {
      await queryRunner.manager.save( cameraUpdated );
      await queryRunner.commitTransaction();
      await queryRunner.release();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error(error)
      handleDbException(error);
    }
  }


  async getAllCamerasFront(token, user: User) {
    // Obtener el usuario completo con sus relaciones para acceder a la secretaría
    const userWithSecretary = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['secretaries']
    });

    if (!userWithSecretary || !userWithSecretary.secretaries) {
      throw new NotFoundException('Usuario no tiene secretaría asignada');
    }

    const secretarieId = userWithSecretary.secretaries.id;

    const data = (await this.cameraRespository.find({
      relations: {
        secretaries_id: true
      },
      where: {
        status: true,
        secretaries_id: {
          id: secretarieId
        }
      }
    })).map(async(camera) => {      
      const cameraSetting = camera.secretaries_id.settings.files.map(async ({ path,filetype, original_file_name,...rest }) => {
        const params = {
          file_type: rest.file_type,
          folderS3: `${path.split('/')[3]}/${path.split('/')[4]}/${path.split('/')[5]}`,
        }
        // console.log("🚀 ~ file: cameras.service.ts:153 ~ CamerasService ~ })).map(async(camera) ~ params:", params)
        const fileBase64 = await this.uploadService.getImages(params, token);
        // console.log("🚀 ~ file: cameras.service.ts:155 ~ CamerasService ~ cameraSetting ~ fileBase64:", fileBase64)
        let objectURL = `data:${rest.file_type};base64,` + fileBase64.base64;

        return {
          ...rest,
          fileBase64: objectURL
        }
      });

      const returnPromiseImages = await Promise.all(cameraSetting)
      .then(result => result)

      return {
        id: camera.id,
        name: camera.name,
        files: returnPromiseImages,
        city: camera.secretaries_id.settings.city,
        secretarieConfig: camera.secretaries_id,
        cameraSettings: camera.settings
      }
    });
    return await Promise.all(data)
    .then(result => result)
  }

}
