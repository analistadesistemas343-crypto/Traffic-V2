import { Injectable, Logger, NotFoundException, BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { CreateMovilizaDto } from './dto/create-moviliza.dto';
import { CreateMovilizaIdsDto } from './dto/create-moviliza-ids.dto';
import { UpdateMovilizaDto } from './dto/update-moviliza.dto';
import { MovilizaApi } from '../apis/moviliza.api';
import { HttpService } from '@nestjs/axios';
import { handleDbException, paginateResponse } from '../helpers/funtions';
// import { IReponseSubpoenaMoviliza } from '../../dist/moviliza/interfaces/IMoviliza.interface';
import { parameters } from '../utils/parameters';
import { CreateSubpoenaService } from '../create-subpoena/create-subpoena.service';
import { CertifySubpoenaService } from '../certify-subpoena/certify-subpoena.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Subpoena } from '../create-subpoena/entities/create-subpoena.entity';
import { Repository } from 'typeorm';
import moment from 'moment-timezone';
import { statesSubpoena } from '../utils/constanst';
import { User } from '../auth/entities/user.entity';

@Injectable()
export class MovilizaService {
  private readonly logger = new Logger('MovilizaService');

  private http = new HttpService();
  private movilizaApi = new MovilizaApi(this.http);

  constructor(
    private readonly createSubpoenaService: CreateSubpoenaService,
    private readonly certifySubpoenaService: CertifySubpoenaService,
    @InjectRepository(Subpoena)
    private readonly subpoenaRespository: Repository<Subpoena>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createFromIds(dto: CreateMovilizaIdsDto, user: User) {
    const userWithSecretary = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['secretaries'],
    });
    if (!userWithSecretary?.secretaries) {
      throw new NotFoundException('Usuario no tiene secretaría asignada');
    }
    const secretarieId = userWithSecretary.secretaries.id;

    const comparendos = await this.certifySubpoenaService.findCertifiedSubpoenasByIds(
      dto.ids,
      secretarieId,
    );

    const foundIds = new Set(comparendos.map((c: any) => c.Id));
    const notFoundIds = dto.ids.filter((id) => !foundIds.has(id));
    if (notFoundIds.length > 0) {
      throw new BadRequestException({
        message: 'Algunos IDs no corresponden a comparendos certificados de su secretaría o no existen.',
        notFoundIds,
      });
    }
    console.log('comparendos', comparendos);
    await this.create(comparendos as CreateMovilizaDto[]);
    return {
      message: 'Envío a Moviliza realizado',
      sent: comparendos.length,
    };
  }

  async create(createMovilizaDto: CreateMovilizaDto[]) {
    const data = {
      "clave": process.env.PASSWORD_MOVILIZA,
      "secretaria": process.env.SECRETARIE_MOVILIZA,
      "usuario": process.env.USER_MOVILIZA,
      "iNconsecutivoComparendo": "",
      "iNnumeroComparendo": "",
      "iNfecha": "",
      "iNhora": "",
      "iNdireccion": "",
      "iNdivipoMunicipio": "",
      "iNlocalidadComuna": "",
      "iNplaca": "",
      "iNdivipoMatricula": "54405000", // TODO: Validar
      "iNtipoV": "",
      "iNtipoS": "",
      "iNcodigoRa": "1",
      "iNcodigoMo": "1",
      "iNcodigoPa": "2",
      "iNidInfractor": "",
      "iNtipoD": "1",
      "iNnombreInfractor": "",
      "iNapellidoInfractor": "",
      "iNedadIn": "",
      "iNdireccionInfractor": "",
      "iNemail": "",
      "iNtelefonoInfractor": "",
      "iNciudadInfractor": "",
      "iNlicenciaConduccion": "",
      "iNtipoC": "",
      "iNidSecretariaExpide": "",
      "iNfechaVence": "",
      "iNtipoInfractor": "1",
      "iNlicenciaTransito": "",
      "iNdivipoLicencia": "",
      "iNidentificacion": "",
      "iNidTipoDocP": "",
      "iNnombreProp": "",
      "iNnombreEmpresa": "",
      "iNnitEmpresa": "",
      "iNtarjetaOperacion": "",
      "iNplacaAgente": "",
      "iNobservaciones": "",
      "iNfuga": "N",
      "iNaccidente": "N",
      "iNinmovilizacion": "N",
      "iNpatioInmoviliza": "",
      "iNdirPatioInmovi": "",
      "iNgruaNumero": "",
      "iNplacaGrua": "",
      "iNconsecutivoIn": "",
      "iNidentificacionTestigo": "",
      "iNnombreTestigo": "",
      "iNdirecTesti": "",
      "iNteleTestigo": "",
      "iNvalorComp": "",
      "iNvalorAdi": "0",
      "iNorganismoTransito": process.env.SECRETARIE_MOVILIZA,
      "iNestado": "1",
      "iNestadoComparendoPolca": "N",
      "iNcodigoInfraccion": "",
      "iNvalorInf": " ",
      "iNgradoAlcoholemia": "",
      "iNcomparendoElectronico": "S",
      "iNfechaNotificacion": "09/10/2023", // TODO: Validar
      "urlEvidencias": "",
      "fotoId": "",
      "videoId": "",
      "iNsinInfractor": "",
      "iNCodigoSistema": ""
    }

    try {
      for (const cMD of createMovilizaDto as any) {
        const inf = cMD.inforinfractor ?? {};
        const safeStr = (...vals: unknown[]) =>
          vals.map((v) => (v != null && v !== '' ? String(v) : '')).join(' ').trim() || '';
        const rawDate = (cMD.hora_fecha_infraccion ?? '').toString().split(' ')[0] ?? '';
        const iNfechaMoviliza = rawDate
          ? moment(rawDate, ['YYYY-MM-DD', 'DD/MM/YYYY'], true).format('DD/MM/YYYY')
          : '';
        const rawTime = (cMD.hora_fecha_infraccion ?? '').toString().split(' ')[1] ?? '';
        const iNhoraMoviliza = rawTime.replace(/:/g, '');
        const data2 = {
          cargaArchivoComparendos: {
            ...data,
            iNconsecutivoComparendo: cMD.Id ?? '',
            iNnumeroComparendo: cMD.Rango ?? '',
            iNfecha: iNfechaMoviliza,
            iNhora: iNhoraMoviliza,
            iNdireccion: cMD.secretaria_adress ?? '',
            iNdivipoMunicipio: process.env.DIVIPO_MOVILIZA ?? '',
            iNplaca: cMD.Placa ?? '',
            iNtipoV: cMD.infoVehicle?.idTipoVehiculo ?? '',
            iNtipoS: parameters.clase_de_servicio.filter((ser) => ser.id === cMD.infoVehicle?.idClaseServicio)[0]?.simit_id ?? '',
            iNidInfractor: inf.nroDocumentoPersona ?? '',
            iNnombreInfractor: safeStr(inf.primerNombre, inf.segudoNombre),
            iNapellidoInfractor: safeStr(inf.primerApellido, inf.segudoApellido),
            iNedadIn: inf.edad ?? '',
            iNdireccionInfractor: inf['dirección'] ?? inf.direccion ?? '',
            iNemail: inf.email === 'NO REGISTRA' ? '' : (inf.email ?? ''),
            iNtelefonoInfractor: inf.telefono ?? '',
            iNciudadInfractor: inf.idMunicipio ?? '',
            iNplacaAgente: cMD.agent_plate ?? '',
            iNvalorComp: (cMD.infractionValue ?? '').toString().replace(/\D/g, '') || '',
            iNvalorInf: (cMD.infractionValue ?? '').toString().replace(/\D/g, '') || '',
            iNcodigoInfraccion: cMD.Infraccion ?? '',
            urlEvidencias: cMD.files?.filter((file: any) => file.path?.split('/')[5]?.split('.')[1] === 'pdf')[0]?.path ?? '',
          },
        };
        const sendInfoToMoviliza = await this.movilizaApi.sendToMoliza(data2);

        const descripcion = sendInfoToMoviliza?.return?.descripcion ?? '';
        const cargados = sendInfoToMoviliza?.return?.cargados ?? '0';
        const cargaExitosa = descripcion === 'Carga Exitosa' && cargados === '1';

        if (!cargaExitosa) {
          this.logger.warn(`Moviliza rechazó comparendo ${cMD.Id}: ${descripcion}`);
          throw new BadRequestException({
            message: 'Moviliza no aceptó el comparendo',
            moviliza_response: sendInfoToMoviliza?.return ?? sendInfoToMoviliza,
            descripcion,
          });
        }

        await this.createSubpoenaService.update(cMD.Id, {
          state: 5,
          moviliza_status: sendInfoToMoviliza,
        });
      }

      return new HttpException('Envio a moviliza realizado', HttpStatus.OK, {
        description: 'Success',
      });
    } catch (error) {
      this.logger.error(`Error in editing subpoena - ${error}`);
      handleDbException(error);
    }
  }

  async getAllMoviliza(paginationDto: PaginationDto, user: User) {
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

    try {
      const supboena = await this.subpoenaRespository.
      findAndCount(
        {
          order: { id: "DESC" },
          take: take,
          skip: skip,
          relations: [ 'user_id', 'infraction_id', 'camera_id', 'camera_id.secretaries_id' ],
          where: {
            state: 5,
            camera_id: {
              secretaries_id: {
                id: secretarieId
              }
            }
          }
        }
      )

      const keysFromSubpoena = supboena[0].map(r => {
        let [id, number_plate , creation_date ] = Object.keys(r);
        return [id = 'Id', number_plate = 'Placa', 'fecha_infraccion', creation_date ='fecha_creacion', 'Ciudad', 'Infraccion', 'id_moviliza', 'cargado_status', 'desc_moviliza'];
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
          // Estado: statesSubpoena[subpoena.state],
          id_moviliza: subpoena.moviliza_status?.return.consecutivoCarga || 'No - reporto',
          cargado_status: subpoena.moviliza_status?.return.cargados || 'No - reporto',
          desc_moviliza: subpoena.moviliza_status?.return.descripcion || 'No - reporto'
        }
      });

      const newDataSource = await Promise.all(dataSource)
      .then(result => result)
  
      supboena[0] = newDataSource as any;
      supboena.push(keysFromSubpoena as any);
  
      return paginateResponse(supboena, page, take);

    } catch (error) {
      this.logger.error(`Error in getAllMoviliza data - ${error}`);
      handleDbException(error);
    }

  }
}
