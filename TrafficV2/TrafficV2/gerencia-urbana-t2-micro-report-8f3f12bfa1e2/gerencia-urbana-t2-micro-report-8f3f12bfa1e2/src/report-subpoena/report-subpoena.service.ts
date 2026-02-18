import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { CreateReportSubpoenaDto } from './dto/create-report-subpoena.dto';
import { UpdateReportSubpoenaDto } from './dto/update-report-subpoena.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Subpoena } from './entities/create-subpoena.entity';
import { Between, createQueryBuilder, DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Camera } from './entities/camera.entity';
import { Infraccion } from './entities/infraccione.entity';
import { handleDbException, paginateResponse } from '../helpers/funtions';
import { Rango } from './entities/rango.entity';
import moment from 'moment-timezone';
import { statesSubpoena, rejectedStatus } from '../utils/constanst';
import { ISubpoena } from './interfaces/ISubpoena';
import { Infractor } from './entities/infractor.entity';
import { Secretaria } from './entities/secretaria.entity';
import { User } from '../auth/entities/user.entity';
import { RuntApi } from 'src/apis/runt.api';
import { HttpService } from '@nestjs/axios';
import * as _ from 'lodash';
import * as XLSX from 'xlsx';

@Injectable()
export class ReportSubpoenaService {
  private readonly logger = new Logger('ReportSubpoenaService');
  private http = new HttpService();
  private runtApi = new RuntApi(this.http);

  constructor(
    @InjectRepository(Subpoena)
    private readonly subpoenaRespository: Repository<Subpoena>,
    @InjectRepository(Camera)
    private readonly cameraRespository: Repository<Camera>,
    @InjectRepository(Infraccion)
    private readonly infraccionRespository: Repository<Infraccion>,
    @InjectRepository(Rango)
    private readonly rangoRespository: Repository<Rango>,
    @InjectRepository(Infractor)
    private readonly infractorRespository: Repository<Infractor>,
    private readonly dataSource: DataSource,
  ) {
  }

  create(createReportSubpoenaDto: CreateReportSubpoenaDto) {
    return 'This action adds a new reportSubpoena';
  }

  async findBySubpoenaReport(paginationDto: PaginationDto, createReportSubpoenaDto: CreateReportSubpoenaDto) {

    const { initialDate, endDate, state, plate, camera_id, infraction_id, range_id } = createReportSubpoenaDto;
    const pagination = paginationDto;

    const take = pagination.limit 
    const page = pagination.offset;
    const skip = (page - 1) * take;

    try {
      let supboena = this.subpoenaRespository
      .createQueryBuilder('c')
      .leftJoinAndSelect(Infraccion, 'inf', 'inf.id  = c.infraction_id')
      .leftJoinAndSelect(Infractor, 'i', 'i.subpoena_id = c.id')
      .leftJoinAndSelect(Camera, 'ca', 'ca.id = c.camera_id')
      .leftJoinAndSelect(Secretaria, 'se', 'se.id = ca.secretaries_id')
      .leftJoinAndSelect(User, 'u', 'u.id  = c.user_id')
      .leftJoin(User, 'certifier', "certifier.id = (c.settings->>'certifiedByUserId')::int")


      if (initialDate && endDate) {
        const startDateAddTime = `${initialDate} 00:00:00`;
        const endDateAddTime = `${endDate} 23:59:59`;
        supboena.where('c.creation_date BETWEEN :startDateAddTime AND :endDateAddTime', { startDateAddTime, endDateAddTime })
      }

      if (state) {
        supboena.andWhere('c.state = :state', { state })
      }

      if (plate) {
        supboena.andWhere('c.number_plate = :plate', { plate })
      }

      if (range_id) {
        supboena.andWhere('c.range_id = :range_id', { range_id })
      }

      if (camera_id) {
        const validCamera = await this.cameraRespository.findOneBy({ id: camera_id });
        if (!validCamera) {
          throw new NotFoundException('Camera not found');
        }
        supboena.andWhere('c.camera_id = :camera_id', { camera_id })
      }

      if (infraction_id) {
        const validInfraction = await this.infraccionRespository.findOneBy({ id: infraction_id });
        if (!validInfraction) {
          throw new NotFoundException('Infraction not found');
        }
        supboena.andWhere('c.infraction_id = :infraction_id', { infraction_id })
      }

      supboena
        .select([
          `c.id as subpoenaId, TO_CHAR(c.creation_date, 'DD/MM/YYYY, HH:MM:SS') as creationDate,
          TO_CHAR(c.update_date, 'DD/MM/YYYY, HH:MM:SS') as updateDate, 
          c.number_plate, c.user_id,
          c.settings as settingSubpoena, c.range_id as range_id, 
          c.state as stateSubpoena, c.cause_rejected AS causeRejected,
          ca.code as cameraId, ca.name as cameraName`,
          `u.name || ' ' ||u.last_name as userNameAgent, u.identification_number as userIdentificationNumberAgent`,
          `c.settings->>'certifiedByUserId' as certifiedByUserId`,
          `certifier.name || ' ' || certifier.last_name as certifierName`,
          `inf.code as infractionCode, inf.description as infractionDescription, inf.value as infractionValue, inf.id as infractionId`,
          `i.names as infractorName, i.last_names as infractorLastNames, i.settigns-> 'objPersonaDto' as inforInfractor, i.id as inforInfractorId, i.adress as infrAdress, i.email as inforEmail , i.identification as inforIdent, i.names as inforName, i.last_names as inforLastNames, i.phone as inforPhone, i.settigns-> 'objVehiculoDto' as infoVehiculoDto`,
          "se.name as nameSecretarie, se.settings-> 'city' as citySecretarie, se.id as idSecretarie"
        ])
        .limit(take)
        .offset(skip)
        .cache(true)

      const result = await supboena.getRawMany();
      const countData = await supboena.getCount();
      const concatData: any = [result, countData];

      const keysFromSubpoena = concatData[0].map(r => {
        let [id, number_plate, creation_date] = Object.keys(r);
        return ['select', id = 'subpoenaid', 'range_id', 'fecha_infraccion', 'creationdate'];
      })[0];

      const dataSource = concatData[0].map(async (subpoena: any) => {
        const name = `${subpoena?.inforname?.replace("UNDEFINED", '') || ""} ${subpoena?.inforlastnames?.replace("UNDEFINED", '') || ""}`;
        const formatBody = {
          ID: subpoena.subpoenaid,
          CAMARA_ID: subpoena.cameraid || "NO REGISTRA",
          FECHA_ACTUALIZACION: subpoena.updatedate ?? subpoena.updateDate ?? "NO REGISTRA",
          FECHA_CREACION: subpoena.creationdate ?? subpoena.creationDate ?? "",
          FECHA_INFRACCION: `${subpoena?.settingsubpoena?.date || ""} - ${subpoena?.settingsubpoena?.hour_minute || ""}`,
          RANGO: subpoena.range_id || "",
          // OBSERVACION_DESCRIPCION: subpoena.infractiondescription,
          PLACA: subpoena.number_plate || "",
          USUARIO_ID: subpoena.user_id || "",
          AGENTE_ID: subpoena.certifiedbyuserid ?? subpoena.certifiedByUserId ?? "",
          AGENTE_NOMBRE: subpoena.certifiername ?? subpoena.certifierName ?? "",
          VALOR: subpoena.infractionvalue || "",
          CLASE_SERVICIO_ID: subpoena?.infovehiculodto?.idClaseServicio || "",
          INFRACCION_ID: subpoena.infractionId || "",
          INFRACTOR_ID: subpoena.inforInfractorId || "",
          MODALIDAD_TRANSPORTE_ID: subpoena?.infovehiculodto?.claseServiTraffic?.simit_id || "",
          RADIO_ACCION_ID: "",
          TIPO_ESTADO_COMPARENDO_ID: subpoena?.statesubpoena || "",
          TIPO_INFRACTOR_ID: subpoena?.infractionid || "",
          TIPO_VEHICULO_ID: subpoena?.infovehiculodto?.idTipoVehiculo || "",
          VEHICULO_ID: subpoena?.infovehiculodto?.tipoVehTraffic?.description || "",
          CODIGO: subpoena.infractioncode || "",
          DESCRIPCION: subpoena.infractiondescription || "",
          VALOR_INFRACCION: subpoena.infractionvalue || "",
          APELLIDO: subpoena.infractorlastnames || "NO REGISTRA",
          CIUDAD_ID: subpoena?.inforinfractor?.idMunicipio ?? subpoena?.inforinfractor?.idmunicipio ?? subpoena.idsecretarie ?? subpoena.idSecretarie ?? "",
          DIRECCION: subpoena.infradress || "NO REGISTRA",
          EMAIL: subpoena.inforemail || "NO REGISTRA",
          IDENFICACION: subpoena.inforident || "NO REGISTRA",
          NOMBRE: name || "NO REGISTRA",
          TELEFONO: subpoena.inforphone || "NO REGISTRA",
          TIPO_IDENFICACION: subpoena?.inforinfractor?.idtipodocumento || "C",
          CELULAR: subpoena.inforphone || "NO REGISTRA",
          EDAD: subpoena?.inforinfractor?.edad || "NO REGISTRA",
          settingsubpoena: subpoena?.settingsubpoena || ""
        }


        return {
          ...formatBody,
          CAUSA_RECHAZO: rejectedStatus[subpoena.causerejected]
        }
      });

      const newDataSource = await Promise.all(dataSource)
      .then(result => result)

      concatData[0] = newDataSource as any;
      concatData.push(keysFromSubpoena as any);

      return paginateResponse(concatData, page, take);
      // return concatData;
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }

  }

  async generateExcelService(paginationDto: PaginationDto, createReportSubpoenaDto: CreateReportSubpoenaDto) {
    const { initialDate, endDate, state, plate, camera_id, infraction_id, range_id } = createReportSubpoenaDto;
    const pagination = paginationDto;

    const take = pagination.limit 
    const page = pagination.offset;
    const skip = (page - 1) * take;

    try {
      let supboena = this.subpoenaRespository
      .createQueryBuilder('c')
      .leftJoinAndSelect(Infraccion, 'inf', 'inf.id  = c.infraction_id')
      .leftJoinAndSelect(Infractor, 'i', 'i.subpoena_id = c.id')
      .leftJoinAndSelect(Camera, 'ca', 'ca.id = c.camera_id')
      .leftJoinAndSelect(Secretaria, 'se', 'se.id = ca.secretaries_id')
      .leftJoinAndSelect(User, 'u', 'u.id  = c.user_id')
      .leftJoin(User, 'certifier', "certifier.id = (c.settings->>'certifiedByUserId')::int")

      if (initialDate && endDate) {
        const startDateAddTime = `${initialDate} 00:00:00`;
        const endDateAddTime = `${endDate} 23:59:59`;
        supboena.where('c.creation_date BETWEEN :startDateAddTime AND :endDateAddTime', { startDateAddTime, endDateAddTime })
      }

      if (state) {
        supboena.andWhere('c.state = :state', { state })
      }

      if (plate) {
        supboena.andWhere('c.number_plate = :plate', { plate })
      }

      if (range_id) {
        supboena.andWhere('c.range_id = :range_id', { range_id })
      }

      if (camera_id) {
        const validCamera = await this.cameraRespository.findOneBy({ id: camera_id });
        if (!validCamera) {
          throw new NotFoundException('Camera not found');
        }
        supboena.andWhere('c.camera_id = :camera_id', { camera_id })
      }

      if (infraction_id) {
        const validInfraction = await this.infraccionRespository.findOneBy({ id: infraction_id });
        if (!validInfraction) {
          throw new NotFoundException('Infraction not found');
        }
        supboena.andWhere('c.infraction_id = :infraction_id', { infraction_id })
      }

      supboena
        .select([
          `c.id as subpoenaId, TO_CHAR(c.creation_date, 'DD/MM/YYYY, HH:MM:SS') as creationDate,
          TO_CHAR(c.update_date, 'DD/MM/YYYY, HH:MM:SS') as updateDate, 
          c.number_plate, c.user_id,
          c.settings as settingSubpoena, c.range_id as range_id, 
          c.state as stateSubpoena, c.cause_rejected AS causeRejected,
          ca.code as cameraId, ca.name as cameraName`,
          `u.name || ' ' ||u.last_name as userNameAgent, u.identification_number as userIdentificationNumberAgent`,
          `c.settings->>'certifiedByUserId' as certifiedByUserId`,
          `certifier.name || ' ' || certifier.last_name as certifierName`,
          `inf.code as infractionCode, inf.description as infractionDescription, inf.value as infractionValue, inf.id as infractionId`,
          `i.names as infractorName, i.last_names as infractorLastNames, i.settigns-> 'objPersonaDto' as inforInfractor, i.id as inforInfractorId, i.adress as infrAdress, i.email as inforEmail , i.identification as inforIdent, i.names as inforName, i.last_names as inforLastNames, i.phone as inforPhone, i.settigns-> 'objVehiculoDto' as infoVehiculoDto`,
          "se.name as nameSecretarie, se.settings-> 'city' as citySecretarie, se.id as idSecretarie"
        ])
        .limit(take)
        .offset(skip)
        .cache(true)

      const result = await supboena.getRawMany();

      const dataSource = result.map(async (subpoena: any) => {
        const name = `${subpoena?.inforname?.replace("UNDEFINED", '') || ""} ${subpoena?.inforlastnames?.replace("UNDEFINED", '') || ""}`;
        const formatBody = {
          ID: subpoena.subpoenaid,
          CAMARA_ID: subpoena.cameraid || "",
          FECHA_ACTUALIZACION: subpoena.updatedate ?? subpoena.updateDate ?? "",
          FECHA_CREACION: subpoena.creationdate ?? subpoena.creationDate ?? "",
          FECHA_INFRACCION: `${subpoena?.settingsubpoena?.date || ""} - ${subpoena?.settingsubpoena?.hour_minute || ""}`,
          RANGO: subpoena.range_id || "",
          // OBSERVACION_DESCRIPCION: subpoena.infractiondescription,
          PLACA: subpoena.number_plate || "",
          USUARIO_ID: subpoena.user_id || "",
          AGENTE_ID: subpoena.certifiedbyuserid ?? subpoena.certifiedByUserId ?? "",
          AGENTE_NOMBRE: subpoena.certifiername ?? subpoena.certifierName ?? "",
          VALOR: subpoena.infractionvalue || "",
          CLASE_SERVICIO_ID: subpoena?.infovehiculodto?.idClaseServicio || "",
          INFRACCION_ID: subpoena.infractionId || "",
          INFRACTOR_ID: subpoena.inforInfractorId || "",
          MODALIDAD_TRANSPORTE_ID: subpoena?.infovehiculodto?.claseServiTraffic?.simit_id || "",
          RADIO_ACCION_ID: "",
          TIPO_ESTADO_COMPARENDO_ID: subpoena?.statesubpoena || "",
          TIPO_INFRACTOR_ID: subpoena?.infractionid || "",
          TIPO_VEHICULO_ID: subpoena?.infovehiculodto?.idTipoVehiculo || "",
          VEHICULO_ID: subpoena?.infovehiculodto?.tipoVehTraffic?.description || "",
          CODIGO: subpoena.infractioncode || "",
          DESCRIPCION: subpoena.infractiondescription || "",
          VALOR_INFRACCION: subpoena.infractionvalue || "",
          APELLIDO: subpoena.infractorlastnames || "NO REGISTRA",
          CIUDAD_ID: subpoena?.inforinfractor?.idMunicipio ?? subpoena?.inforinfractor?.idmunicipio ?? subpoena.idsecretarie ?? subpoena.idSecretarie ?? "",
          DIRECCION: subpoena.infradress || "NO REGISTRA",
          EMAIL: subpoena.inforemail || "NO REGISTRA",
          IDENFICACION: subpoena.inforident || "NO REGISTRA",
          NOMBRE: name || "NO REGISTRA",
          TELEFONO: subpoena.inforphone || "NO REGISTRA",
          TIPO_IDENFICACION: subpoena?.inforinfractor?.idtipodocumento || "C",
          CELULAR: subpoena.inforphone || "NO REGISTRA",
          EDAD: subpoena?.inforinfractor?.edad || "NO REGISTRA",
        }


        return {
          ...formatBody,
          CAUSA_RECHAZO: rejectedStatus[subpoena.causerejected]
        }
      });

      const newDataSource = await Promise.all(dataSource)
      .then(result => result)

      this.logger.log('Excel generated successfully');
      return newDataSource;
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }
  }

  async chartReport(paginationDto: PaginationDto, createReportSubpoenaDto: CreateReportSubpoenaDto) {
    const { initialDate, endDate, state, plate, camera_id, infraction_id, range_id } = createReportSubpoenaDto;
    const pagination = paginationDto;

    const take = pagination.limit || 10
    const page = pagination.offset || 1;
    const skip = (page - 1) * take;

    try {
      let supboenaChart = this.subpoenaRespository
      .createQueryBuilder('c')

      if (initialDate && endDate) {
        const startDateAddTime = `${initialDate} 00:00:00`;
        const endDateAddTime = `${endDate} 23:59:59`;
        supboenaChart.where('c.creation_date BETWEEN :startDateAddTime AND :endDateAddTime', { startDateAddTime, endDateAddTime })
      }

      supboenaChart
      .select([
        'count(*), c.state'
      ])
      .groupBy('c.state')
      .limit(take)
      .offset(skip)
      .cache(true)

      const resultReportChart = await supboenaChart.getRawMany();

      const backgroundColor = [
        'rgba(255, 205, 86, 0.2)', // amarillo
        'rgba(75, 192, 192, 0.2)', //verde 
        'rgba(255, 159, 64, 0.2)', // naranja
        'rgba(255, 99, 132, 0.2)', // rojo
        'rgba(54, 162, 235, 0.2)',
        'rgba(153, 102, 255, 0.2)',
        'rgba(201, 203, 207, 0.2)'
      ]
      
      const borderColor = [
        'rgb(255, 205, 86)', // amarillo
        'rgb(75, 192, 192)', //verde 
        'rgb(255, 159, 64)', // naranja
        'rgb(255, 99, 132)', // rojo
        'rgb(54, 162, 235)',
        'rgb(153, 102, 255)',
        'rgb(201, 203, 207)'
      ]

      const getDataHeader = resultReportChart.map(report => statesSubpoena[report.state]);
      const getReportValues = resultReportChart.map(report => Number(report.count))
      const reportChartResult = [getDataHeader, getReportValues, backgroundColor, borderColor];

      return reportChartResult;
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }
  }

  findOne(id: number) {
    return `This action returns a #${id} reportSubpoena`;
  }

  update(id: number, updateReportSubpoenaDto: UpdateReportSubpoenaDto) {
    return `This action updates a #${id} reportSubpoena`;
  }

  remove(id: number) {
    return `This action removes a #${id} reportSubpoena`;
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
      try {
        return await this.runtApi.consultaRunt(body, token)
      } catch (error) {
        this.logger.error(`Error get token from runt - ${error}`);
        handleDbException(error);
        return;
      }
  }
}
