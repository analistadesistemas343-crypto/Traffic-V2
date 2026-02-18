import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { UpdateConsultaDto } from './dto/update-consulta.dto';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { RuntApi } from '../apis/runt.api';
import { HttpService } from '@nestjs/axios';
import { handleDbException } from 'src/helpers/funtions';
import { Repository } from 'typeorm';
import { Subpoena } from './entities/create-subpoena.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { PaginationDto } from '../common/dto/pagination.dto';
import moment from 'moment-timezone';
import { paginateResponse } from '../helpers/funtions';
import { Infractor } from './entities/infractor.entity';
import { InternalApi } from '../apis/internal.api';
import { User } from '../auth/entities/user.entity';

const STATE = {
  1: 'Creado',
  2: 'Por Certificar',
  3: 'Certificado',
  4: 'Rechazado',
  5: 'Emitido',
}
@Injectable()
export class ConsultasService {
  private readonly logger = new Logger('ConsultasService');

  private readonly http = new HttpService();
  private readonly runtApi = new RuntApi(this.http);
  private readonly privateRunt = new InternalApi(this.http);

  constructor(
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    @InjectRepository(Subpoena)
    private readonly subpoenaRespository: Repository<Subpoena>,
    @InjectRepository(Infractor)
    private readonly infractorRespository: Repository<Infractor>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {

  }

  async runtConsulta(createConsultaDto: CreateConsultaDto, tokenApp: string) {
    try {
      let token = await this.loginRunt(tokenApp); 

      const { documentNumber, documentType, plate } = createConsultaDto;

      const bodyRunt: any = {};

      const filter = [
        {
          check: () => !plate , objectCreate: () => {
            bodyRunt.idtipodocumento = documentType;
            bodyRunt.nroDocumentoPersona = documentNumber;
          } 
        },
        {
          check: () => plate && documentNumber && documentType , objectCreate: () => {
            bodyRunt.idtipodocumento = documentType;
            bodyRunt.nroDocumentoPersona = documentNumber;
            bodyRunt.vehiculoPlaca = plate;
          } 
        },
        {
          check: () => plate && !documentNumber && !documentType , objectCreate: () => {
            bodyRunt.vehiculoPlaca = plate;
          } 
        },
        {
          check: () => plate && !documentNumber && documentType , objectCreate: () => {
            bodyRunt.vehiculoPlaca = plate;
            bodyRunt.idtipodocumento = documentType;
          } 
        },
      ]

      
      filter.find(validation => validation?.check()).objectCreate();
      let resultFromRunt: any;

        resultFromRunt = await this.privateRunt.consultaRunt(bodyRunt, token, tokenApp)
        if (!resultFromRunt) {
          this.logger.log("Intenta nuevamente es unos minutos");
          throw new Error("Intenta nuevamente es unos minutos");
        }
      return resultFromRunt;
    } catch (error) {
      this.logger.log("Error in catch - runtConsulta", error);
      handleDbException(error);
    }
  }


  async consultasInternas(createConsultaDto: CreateConsultaDto, paginationDto: PaginationDto, user: User) {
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

    const { documentNumber, documentType, plate } = createConsultaDto;

    let subpoena: any;

    if ( documentNumber && !plate ) {
      const response = await this.infractorRespository
      .createQueryBuilder('i')
      .leftJoinAndSelect('i.subpoenaInfo', 'subpoenaInfo')
      .leftJoinAndSelect('subpoenaInfo.camera_id', 'camera_id')
      .leftJoinAndSelect('camera_id.secretaries_id', 'secretaries_id')
      .leftJoinAndSelect('subpoenaInfo.infraction_id', 'infraction_id')
      .where('i.identification = :documentNumber', { documentNumber })
      .andWhere('secretaries_id.id = :secretarieId', { secretarieId })
      .take(take)
      .skip(skip)
      .cache(true)
      .getManyAndCount();
      
      const modResponse = response[0].map((r: any) => {
        return r.subpoenaInfo;
      });
      subpoena = [modResponse, response[1]];
    } else if ( plate && documentNumber ) {
      const response = this.infractorRespository
      .createQueryBuilder('i')
      .leftJoinAndSelect('i.subpoenaInfo', 'subpoenaInfo')
      .leftJoinAndSelect('subpoenaInfo.camera_id', 'camera_id')
      .leftJoinAndSelect('camera_id.secretaries_id', 'secretaries_id')
      .leftJoinAndSelect('subpoenaInfo.infraction_id', 'infraction_id')
      .where('i.identification = :documentNumber', { documentNumber })
      .andWhere('subpoenaInfo.number_plate = :plate', { plate })
      .andWhere('secretaries_id.id = :secretarieId', { secretarieId })
      .select([])
      .limit(take)
      .offset(skip)
      .cache(true)
      
      const result = await response.getRawMany();
      const countData = await response.getCount();
      subpoena = [result, countData];
    }
      else {
      subpoena = await this.subpoenaRespository.
      findAndCount(
        {
          order: { id: "ASC" },
          take: take,
          skip: skip,
          relations: [ 'user_id', 'infraction_id', 'camera_id', 'camera_id.secretaries_id' ],
          cache: true,
          where: {
            number_plate: plate?.trim() || null,
            camera_id: {
              secretaries_id: {
                id: secretarieId
              }
            }
          }
        }
      ) 
    }

    const keysFromSubpoena = subpoena[0].map(r => {
      let [id, number_plate , creation_date ] = Object.keys(r);
      return ["rango", "fecha", "ciudad", "infraccion", "estado", "placa", "files"];
    })[0];

    const dataSource = subpoena[0].map(async (subpoena: any) => {
      const dateFormat = moment(subpoena.creation_date).tz('America/Bogota').format('DD/MM/YYYY, hh:mm:ss a');
      return {
        rango: subpoena.range_id,
        fecha: dateFormat,
        ciudad: subpoena.camera_id?.secretaries_id?.settings.city || subpoena?.settings?.city || 'No disponible',
        infraccion: subpoena.infraction_id?.code || subpoena?.code || "No disponible",
        infraction_desc: subpoena.infraction_id?.description || subpoena?.description || "No disponible",
        estado: STATE[subpoena.state],
        placa: subpoena.number_plate,
        files: subpoena.settings.files.filter(file => file.path.split('.')[file.path.split('.').length - 1] === 'pdf')
      }
    });

    const newDataSource = await Promise.all(dataSource)
    .then(result => result)

    subpoena[0] = newDataSource as any;
    subpoena.push(keysFromSubpoena as any);

    return paginateResponse(subpoena, page, take);
  }

  async loginRunt(tokenApp: string) {
    let token = '';
    try {
      token = await this.cacheManager.get('runtToken');
      if (!token) {
        this.logger.log("ENTER TO GET A TOKEN");
        let tokenRunt = await this.privateRunt.tokenRunt(tokenApp);
        await this.cacheManager.set('runtToken', tokenRunt.token);
        token = tokenRunt.token;
      }
      return token
    } catch (error) {
      handleDbException(error);
    }
  }
}
