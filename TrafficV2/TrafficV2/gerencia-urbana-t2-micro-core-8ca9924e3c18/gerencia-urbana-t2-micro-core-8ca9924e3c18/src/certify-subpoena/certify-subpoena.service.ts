import { Injectable, Logger, NotFoundException, BadRequestException, Inject, HttpException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateCertifySubpoenaDto } from './dto/create-certify-subpoena.dto';
import { UpdateCertifySubpoenaDto } from './dto/update-certify-subpoena.dto';
import { Subpoena } from '../create-subpoena/entities/create-subpoena.entity';
import { Repository, DataSource } from 'typeorm';
import { CreateSubpoenaService } from '../create-subpoena/create-subpoena.service';
import { handleDbException, paginateResponse } from '../helpers/funtions';
import { RuntApi } from '../apis/runt.api';
import { HttpService } from '@nestjs/axios';
import { constants } from 'http2';
import { IRuntResponse } from './interface/runtReponse.interface';
import { ComparendosApi } from '../apis/comparendos.api';
import moment from 'moment-timezone';
import { Between } from "typeorm";
import { User } from '../auth/entities/user.entity';
import { parameters } from '../utils/parameters';
import { PdfApi } from '../apis/pdf.api';
import { InfractorService } from '../infractor/infractor.service';
import { CreateInfractorDto } from '../infractor/dto/create-infractor.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { statesSubpoena } from '../utils/constanst';
import { Rango } from '../create-subpoena/entities/rango.entity';
import { Secretaria } from '../auth/entities/secretaria.entity';
import * as _ from 'lodash';
import { UserFiles } from '../auth/entities/user_files.entity';
import { CreateCreateSubpoenaDto } from '../create-subpoena/dto/create-create-subpoena.dto';
import { UpdateCreateSubpoenaDto } from '../create-subpoena/dto/update-create-subpoena.dto';
import { Infractor } from '../infractor/entities/infractor.entity';
import { Camera } from '../create-subpoena/entities/camera.entity';
import { Infraccion } from '../create-subpoena/entities/infraccione.entity';
import { PrivateApi } from '../apis/privateApi.api';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Whitelist } from '../create-subpoena/entities/whitelist.entity'


const CREATESUBPOENA = 1;
export const REJECTSUBPOENA = 4;
export const CERTIFIEDSUBPOENA = 3;
export const BYCERTIFIEDSUBPOENA = 2;

@Injectable()
export class CertifySubpoenaService {
  private readonly logger = new Logger('CertifySubpoenaService');
  private readonly http = new HttpService();
  private readonly privateApi = new PrivateApi(this.http);
  
  private readonly comparendosApi = new ComparendosApi(this.http);
  private readonly pdfApi = new PdfApi(this.http);

  constructor(
    @InjectRepository(Subpoena)
    private readonly subpoenaRespository: Repository<Subpoena>,
    @InjectRepository(Rango)
    private readonly rangoRespository: Repository<Rango>,
    @InjectRepository(Secretaria)
    private readonly secretaryRespository: Repository<Secretaria>,
    @InjectRepository(UserFiles)
    private readonly userFilesRespository: Repository<UserFiles>,
    @InjectRepository(User)
    private readonly userRespository: Repository<User>,
    @InjectRepository(Infractor)
    private readonly infractorRespository: Repository<Infractor>,
    private readonly dataSource: DataSource,
    private readonly infractorService: InfractorService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    @InjectRepository(Infraccion)
    private readonly infractionRespository: Repository<Infraccion>,
  ) { }


  async certifySubpna(id: string, createCertifySubpoenaDto: CreateCertifySubpoenaDto, token: string, user: User, subpoenaService: CreateSubpoenaService) {
    let { newState, plate, infractionsInfo, infractionsCode }: any = createCertifySubpoenaDto;
    plate = plate.toUpperCase();
    infractionsCode = infractionsCode.toUpperCase();
    const infractionsArray = [];
    infractionsArray.push({ id });
    const bodyInitial: any = {
      vehiculoPlaca: plate
    }
    try {
      // actualizacion de estado del comparendo
      await this.updateState(+id, newState, subpoenaService);

      // Consulta al Runt
      // let tokenRunt = await this.privateApi.tokenRunt(token);
      let tokenRunt: any = await this.loginRunt(token);
      console.log("🚀 ~ CertifySubpoenaService ~ certifySubpna ~ tokenRunt:", tokenRunt)
      // let tokenRunt: any;

      let initialInfoInfractor: IRuntResponse;

      // if (Number(tokenRunt.codigoRespuesta) === constants.HTTP_STATUS_OK) {
        if (tokenRunt) {

        const tokenR = `Bearer ${ tokenRunt }`;
        initialInfoInfractor = await this.privateApi.consultaRunt(bodyInitial, tokenR, token);
        console.log("🚀 ~ certifySubpna ~ initialInfoInfractor:", initialInfoInfractor)

        if (!initialInfoInfractor) {
          await this.updateState(+id, CREATESUBPOENA, subpoenaService);
          throw new BadRequestException('Servicio del runt no responde - RUNT');
        }

        // validacion cuando no tiene propietasrio el vehiculo - placa

        // if (!initialInfoInfractor.listaPropietarios[0]) {
        //   await this.updateState(+id, REJECTSUBPOENA, 4, subpoenaService);
        //   throw new BadRequestException('Se pasa a rechazo comparendo ya que no se tiene informacion - RUNT');
        // }

        // const validationWhiteList = await this.findWhiteListByPlate(plate);

        // if (validationWhiteList) {
        //   await this.updateState(+id, REJECTSUBPOENA, 3);
        //   throw new BadRequestException('Se pasa a rechazo comparendo placa en lista blanca - White list');
        // }


        // const actualDate = moment().tz('America/Bogota');
        // const differentDays = moment().tz('America/Bogota').subtract(Number(infractionsInfo.rangeInfractions), 'days');

        // // Validacion por rango de tiempo del mismo comparendos
        // const validationSubpoenas = await this.subpoenaRespository.findAndCount({
        //   where: {
        //     number_plate: plate,
        //     state: CERTIFIEDSUBPOENA,
        //     creation_date: Between(
        //       differentDays,
        //       actualDate,
        //     ) as any,
        //     infraction_id: infractionsInfo.idInfractions
        //   }
        // })

        // if (validationSubpoenas[1] >= 1) {
        //   // await this.updateState(+id, REJECTSUBPOENA, 9);
        //   throw new BadRequestException(`Se pasa a rechazo comparendo, rango de fecha menor a ${infractionsInfo.rangeInfractions} dias - RANGO`);
        // }


        bodyInitial['idtipodocumento'] = initialInfoInfractor.listaPropietarios[0].tipoDoc;
        bodyInitial['nroDocumentoPersona'] = initialInfoInfractor.listaPropietarios[0].numDoc;

        initialInfoInfractor = await this.privateApi.consultaRunt(bodyInitial, tokenR, token);
        console.log("🚀 ~ certifySubpna ~ initialInfoInfractor:", initialInfoInfractor)
        if (!initialInfoInfractor) {
          await this.updateState(+id, CREATESUBPOENA, subpoenaService);
          throw new BadRequestException('Servicio del runt no responde - RUNT PARTE 2');
        }

        initialInfoInfractor['objVehiculoDto']['tipoVehTraffic'] = parameters.tipo_de_vehiculo.filter(data => data.simit_id === initialInfoInfractor.objVehiculoDto.idTipoVehiculo)[0];
        initialInfoInfractor['objVehiculoDto']['claseServiTraffic'] = parameters.clase_de_servicio.filter(data => data.simit_id === initialInfoInfractor.objVehiculoDto.idClaseServicio)[0];

        // Validacion del soat y tecno - he insercion en base de datos
        if (infractionsCode !== 'C35') {
          if (!initialInfoInfractor.rtmDTO.vigente && initialInfoInfractor.rtmDTO.requiere) {
            const infractionsInsert: any = await this.creationNewSubpoenaInProcess(id, token, plate, initialInfoInfractor, 'C35', user, true, subpoenaService)
            infractionsArray.push(infractionsInsert);
            const base_subpoena_id: UpdateCertifySubpoenaDto = {
              base_subpoena: +id
            }
            await this.update(+infractionsInsert.id, base_subpoena_id)
            console.log('termine c35');
          }
        }

        console.log('-=====> infractionsArray c35', infractionsArray);
        if (infractionsCode !== 'D02') {
          if (!initialInfoInfractor.soatDTO.vigente) {
            const infractionsInsert: any = await this.creationNewSubpoenaInProcess(id, token, plate, initialInfoInfractor, 'D02', user, true, subpoenaService)
            infractionsArray.push(infractionsInsert);
            const base_subpoena_id: UpdateCertifySubpoenaDto = {
              base_subpoena: +id
            }
            await this.update(+infractionsInsert.id, base_subpoena_id)
            console.log('termine d02');
          }
        }
        console.log('-=====> infractionsArray d02', infractionsArray);

        await this.creationNewSubpoenaInProcess(id, token, plate, initialInfoInfractor, infractionsCode, user, false, subpoenaService);
        const base_subpoena_id: UpdateCertifySubpoenaDto = {
          base_subpoena: +id
        }
        await this.update(+id, base_subpoena_id)
      }
      return;
    } catch (error) {
      this.logger.error(`Error in editing subpoena - ${error}`);
      handleDbException(error);
      return;
    }
  }


  async updateState(idSubpoena: number, newState: number, service: CreateSubpoenaService, cause?: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {

      await service.findOne(idSubpoena);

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

  async saveCertifiedByUserId(subpoenaId: number, certifiedByUserId: number) {
    await this.subpoenaRespository
      .createQueryBuilder()
      .update(Subpoena)
      .set({
        settings: () => `settings || '{"certifiedByUserId": ${certifiedByUserId}}'::jsonb`
      })
      .where('id = :id', { id: subpoenaId })
      .execute();
  }

  async creationNewSubpoenaInProcess(id: any, token: string, plate: string, initialInfoInfractor: any, infractionCode: string, user: any, flat: boolean, service: CreateSubpoenaService) {
    try {
      return await new Promise(async (resolve) => {
        console.log('Entre a crear un nuevo comparendos');
        const dataInfractions: any = await service.findOne(+id);
        
        const idInfractions = await this.findInfractionByName(infractionCode);

        console.log('files ---->',dataInfractions.settings.files);
        const files = dataInfractions.settings.files.filter(data => data.path.trim().split('/')[5].split('.')[1] !== 'pdf');
        console.log("🚀 ~ CertifySubpoenaService ~ returnawaitnewPromise ~ files:", files)
        const filesPdf = dataInfractions.settings.files.filter(data => data.path.trim().split('/')[5].split('.')[1] === 'pdf');
        console.log("🚀 ~ CertifySubpoenaService ~ returnawaitnewPromise ~ filesPdf:", filesPdf)
        let idDataInsertion = id;
        console.log('====>',flat);
        if (flat) {
          const bodySubpoena: any = {
            numberPlate: dataInfractions.number_plate,
            cameraId: dataInfractions.camera_id.id,
            infractionId: idInfractions.id,
            date: dataInfractions.settings.date,
            hour_minute: dataInfractions.settings.hour_minute,
            state: BYCERTIFIEDSUBPOENA
          }
          idDataInsertion = await service.create(bodySubpoena, user);
        }

        const bodyToPdf = {
          "idComparendo": flat ? idDataInsertion.id.toString() : id,
          "filePathPdf": filesPdf[0].path,
          "infractionsCode": infractionCode,
          "plate": plate,
          "infoComparendo": initialInfoInfractor,
          "descriptionInfractions": idInfractions.description,
          "idComparendoFolderS3": id,
          "isDecertificate": false
        }

        const persona = initialInfoInfractor.objPersonaDto;
        const bodyCreationInfractor: CreateInfractorDto = {
          names: [persona.primerNombre, persona.segudoNombre].filter(Boolean).join(' ').trim(),
          last_names: [persona.primerApellido, persona.segudoApellido].filter(Boolean).join(' ').trim(),
          email: persona.email,
          identification: persona.nroDocumentoPersona.toString(),
          phone: persona.celular,
          adress: persona['dirección'],
          city: null,
          subpoenaId: flat ? idDataInsertion.id.toString() : id,
          settigns: initialInfoInfractor
        }
        console.log("🚀 ~ CertifySubpoenaService ~ returnawaitnewPromise ~ bodyCreationInfractor:", bodyCreationInfractor)
        await this.infractorService.create(bodyCreationInfractor, service);
        console.log('========>  await this.infractorService.create(bodyCreationInfractor) < ===============');
        const creationPdf = await this.pdfApi.editPdtSubpoena(bodyToPdf, token);
        console.log("🚀 PDF API REPONSE ~ CertifySubpoenaService ~ returnawaitnewPromise ~ creationPdf:", creationPdf)
        files.push(creationPdf);
        const idUpdateUrls = flat ? idDataInsertion.id : id;
        await service.updateUrls(idUpdateUrls, files)
        console.log("🚀 ~ CertifySubpoenaService ~ returnawaitnewPromise ~ idUpdateUrls:", idUpdateUrls)
        resolve(idDataInsertion)
      })
    } catch (error) {
      this.logger.error(`creationNewSubpoenaInProcess process - ${error}`);
      handleDbException(error);
    }

  }

  async findAll(paginationDto: PaginationDto, user: User | any) {
    const pagination = paginationDto;

    const take = pagination.limit || 10
    const page = pagination.offset || 1;
    const skip = (page - 1) * take;

    delete user.iat;
    delete user.exp;

    // Obtener el usuario completo con sus relaciones para acceder a la secretaría
    const userWithSecretary = await this.userRespository.findOne({
      where: { id: user.id },
      relations: ['secretaries']
    });

    if (!userWithSecretary || !userWithSecretary.secretaries) {
      throw new NotFoundException('Usuario no tiene secretaría asignada');
    }

    const secretarieId = userWithSecretary.secretaries.id;

    const supboena = await this.subpoenaRespository.
      findAndCount(
        {
          order: { creation_date: "DESC" },
          take: take,
          skip: skip,
          relations: ['user_id', 'infraction_id', 'camera_id', 'camera_id.secretaries_id'],
          where: {
            state: 2,
            camera_id: {
              secretaries_id: {
                id: secretarieId
              }
            }
          }
        }
      )

    const keysFromSubpoena = supboena[0].map(r => {
      let [id, number_plate, creation_date] = Object.keys(r);
      return [id = 'Id', number_plate = 'Placa', 'fecha_infraccion', creation_date = 'fecha_creacion', 'Ciudad', 'Infraccion', 'Usuario', 'Rango', 'Estado', 'Ocupado', 'Acciones'];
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
        Rango: '',
        Ocupado: subpoena.occupied ? 'Ocupado' : 'Libre',
        ocupadoBol: subpoena.occupied,
        base_subpoena: subpoena.base_subpoena,
        Estado: statesSubpoena[subpoena.state],
        hora_fecha_infraccion: `${subpoena.settings.date} ${subpoena.settings.hour_minute}`,
        infractionDescription: subpoena.infraction_id.description,
        files: subpoena.settings.files,
        infractionsInfo: {
          idInfractions: subpoena.infraction_id.id,
          rangeInfractions: subpoena.infraction_id.interval_days
        },
        secretaria_id: subpoena.camera_id.secretaries_id.id
      }
    });

    const newDataSource = await Promise.all(dataSource)
      .then(result => result)

    supboena[0] = newDataSource as any;
    supboena.push(keysFromSubpoena as any);

    return paginateResponse(supboena, page, take);
  }

  async findAllCertifiedSubpoena(paginationDto: PaginationDto, user: User | any) {
    const pagination = paginationDto;

    const take = pagination.limit || 10
    const page = pagination.offset || 1;
    const skip = (page - 1) * take;

    delete user.iat;
    delete user.exp;

    // Obtener el usuario completo con sus relaciones para acceder a la secretaría
    const userWithSecretary = await this.userRespository.findOne({
      where: { id: user.id },
      relations: ['secretaries']
    });

    if (!userWithSecretary || !userWithSecretary.secretaries) {
      throw new NotFoundException('Usuario no tiene secretaría asignada');
    }

    const secretarieId = userWithSecretary.secretaries.id;

    try {
      let supboena = this.subpoenaRespository
        .createQueryBuilder('c')
        .leftJoin(Infractor, 'i', 'i.subpoena_id = c.id')
        .leftJoin(Camera, 'ca', 'ca.id = c.camera_id')
        .leftJoin(Secretaria, 'se', 'se.id = ca.secretaries_id')
        .leftJoin(User, 'u', 'u.id = c.user_id')
        .leftJoin(User, 'certifiedUser', "certifiedUser.id = (c.settings->>'certifiedByUserId')::int")
        .leftJoin(Infraccion, 'inf', 'inf.id = c.infraction_id')
        .where('c.state = :state', { state: 3 })
        .andWhere('se.id = :secretarieId', { secretarieId })
        .select([
          `c.id as subpoenaId, c.number_plate as number_plate, c.base_subpoena, c.rango_db_id,TO_CHAR(c.creation_date, 'DD/MM/YYYY, HH:MM:SS') as creationDate, c.settings as settingSubpoena, c.range_id as range_id, 
          c.state as stateSubpoena, c.cause_rejected AS causeRejected,
          ca.code as cameraId, ca.name as cameraName`,
          `COALESCE(certifiedUser.name || ' ' || certifiedUser.last_name, u.name || ' ' || u.last_name) as userNameAgent, COALESCE(certifiedUser.identification_number, u.identification_number) as userIdentificationNumberAgent, COALESCE(certifiedUser.agent_plate, u.agent_plate) as agent_plate`,
          `inf.code as infractionCode, inf.id as infractionId, inf.interval_days as interval_days ,inf.description as infractionDescription, CAST(inf.value AS NUMERIC)::INTEGER::TEXT as infractionValue`,
          `i.names as infractorName, i.last_names as infractorLastNames, i.settigns-> 'objPersonaDto' as inforInfractor,
          i.settigns-> 'objVehiculoDto' as infoVehicle`,
          "se.name as nameSecretarie, se.settings-> 'city' as citySecretarie, se.id as secretarieId, se.address as addressSecretarie"
        ])
        .limit(take)
        .offset(skip)
        .orderBy(
          'i.id', 'DESC'
        )
        .cache(true)


      const result = await supboena.getRawMany();
      const countData = await supboena.getCount();
      const concatData: any = [result, countData];

      const keysFromSubpoena = concatData[0].map(r => {
        let [id, number_plate, creation_date] = Object.keys(r);
        return ['select', id = 'Id', number_plate = 'Placa', 'fecha_infraccion', creation_date = 'fecha_creacion', 'Ciudad', 'Infraccion', 'Usuario', 'Rango', 'Estado', 'Acciones'];
      })[0];

      const dataSource = concatData[0].map(async (subpoena: any) => {
        return {
          Id: subpoena.subpoenaid,
          Placa: subpoena.number_plate,
          fecha_infraccion: subpoena.settingsubpoena.date,
          fecha_creacion: subpoena.creationdate,
          Ciudad: subpoena.citysecretarie,
          Infraccion: subpoena.infractioncode,
          Usuario: subpoena.usernameagent,
          Rango: subpoena.range_id,
          base_subpoena: subpoena.base_subpoena,
          Estado: statesSubpoena[subpoena.statesubpoena],
          hora_fecha_infraccion: `${subpoena.settingsubpoena.date} ${subpoena.settingsubpoena.hour_minute}`,
          infractionDescription: subpoena.infractiondescription,
          files: subpoena.settingsubpoena.files,
          infractionsInfo: {
            idInfractions: subpoena.infractionid,
            rangeInfractions: subpoena.interval_days
          },
          secretaria_id: subpoena.secretarieid,
          secretaria_adress: subpoena.addresssecretarie,
          rango_id: subpoena.rango_db_id,
          inforinfractor: subpoena.inforinfractor,
          infoVehicle: subpoena.infovehicle,
          agent_plate: subpoena.agent_plate,
          infractionValue: subpoena.infractionvalue
        }
      });

      const newDataSource = await Promise.all(dataSource)
      .then(result => result)

      concatData[0] = newDataSource as any;
      concatData.push(keysFromSubpoena as any);

      return paginateResponse(concatData, page, take);
    } catch (error) {
      this.logger.error(`Error in editing subpoena - ${error}`);
      handleDbException(error);
    }
  }

  /**
   * Obtiene comparendos certificados por IDs para envío a Moviliza (v2).
   * Solo devuelve comparendos con state = CERTIFIEDSUBPOENA y de la secretaría indicada.
   */
  async findCertifiedSubpoenasByIds(
    ids: number[],
    secretarieId: number,
  ): Promise<any[]> {
    if (!ids?.length) return [];
    const supboena = this.subpoenaRespository
      .createQueryBuilder('c')
      .leftJoin(Infractor, 'i', 'i.subpoena_id = c.id')
      .leftJoin(Camera, 'ca', 'ca.id = c.camera_id')
      .leftJoin(Secretaria, 'se', 'se.id = ca.secretaries_id')
      .leftJoin(User, 'u', 'u.id = c.user_id')
      .leftJoin(User, 'certifiedUser', "certifiedUser.id = (c.settings->>'certifiedByUserId')::int")
      .leftJoin(Infraccion, 'inf', 'inf.id = c.infraction_id')
      .where('c.state = :state', { state: CERTIFIEDSUBPOENA })
      .andWhere('se.id = :secretarieId', { secretarieId })
      .andWhere('c.id IN (:...ids)', { ids })
      .select([
        `c.id as subpoenaId, c.number_plate as number_plate, c.base_subpoena, c.rango_db_id, TO_CHAR(c.creation_date, 'DD/MM/YYYY, HH:MM:SS') as creationDate, c.settings as settingSubpoena, c.range_id as range_id,
          c.state as stateSubpoena, c.cause_rejected AS causeRejected,
          ca.code as cameraId, ca.name as cameraName`,
        `COALESCE(certifiedUser.name || ' ' || certifiedUser.last_name, u.name || ' ' || u.last_name) as userNameAgent, COALESCE(certifiedUser.identification_number, u.identification_number) as userIdentificationNumberAgent, COALESCE(certifiedUser.agent_plate, u.agent_plate) as agent_plate`,
        `inf.code as infractionCode, inf.id as infractionId, inf.interval_days as interval_days , inf.description as infractionDescription, CAST(inf.value AS NUMERIC)::INTEGER::TEXT as infractionValue`,
        `i.names as infractorName, i.last_names as infractorLastNames, i.settigns-> 'objPersonaDto' as inforInfractor,
          i.settigns-> 'objVehiculoDto' as infoVehicle`,
        "se.name as nameSecretarie, se.settings-> 'city' as citySecretarie, se.id as secretarieId, se.address as addressSecretarie",
      ])
      .orderBy('c.id', 'ASC');

    const result = await supboena.getRawMany();
    return Promise.all(
      result.map((subpoena: any) => ({
        Id: subpoena.subpoenaid,
        Placa: subpoena.number_plate,
        fecha_infraccion: subpoena.settingsubpoena?.date,
        fecha_creacion: subpoena.creationdate,
        Ciudad: subpoena.citysecretarie,
        Infraccion: subpoena.infractioncode,
        Usuario: subpoena.usernameagent,
        Rango: subpoena.range_id,
        base_subpoena: subpoena.base_subpoena,
        Estado: statesSubpoena[subpoena.statesubpoena],
        hora_fecha_infraccion: subpoena.settingsubpoena
          ? `${subpoena.settingsubpoena.date} ${subpoena.settingsubpoena.hour_minute}`
          : '',
        infractionDescription: subpoena.infractiondescription,
        files: subpoena.settingsubpoena?.files ?? [],
        infractionsInfo: {
          idInfractions: subpoena.infractionid,
          rangeInfractions: subpoena.interval_days,
        },
        secretaria_id: subpoena.secretarieid,
        secretaria_adress: subpoena.addresssecretarie,
        rango_id: subpoena.rango_db_id,
        inforinfractor: subpoena.inforinfractor,
        infoVehicle: subpoena.infovehicle,
        agent_plate: subpoena.agent_plate,
        infractionValue: subpoena.infractionvalue,
      })),
    );
  }

  async findOne(id: number) {
    let subpoena = await this.subpoenaRespository.findOne({
      where: { id: id, state: 2 },
    });
    if (!subpoena) throw new NotFoundException(`The subpoena with id ${id} does not exists`);
    return subpoena;
  }

  async findOneSubpoena(id: number) {
    let subpoena = await this.subpoenaRespository.findOne({ 
      where: { id: id },
      relations: {
        camera_id: true,
        user_id:true
      }
    });
    if (!subpoena) throw new NotFoundException(`The subpoena with id ${id} does not exists`);
    return subpoena;
  }

  async getOccupiedSubpoena(id: number) {
    await this.findOne(id);
    const { occupied } = await this.subpoenaRespository.findOneBy({ id });
    return { occupied };
  }

  async getInfoPlateRunt(plate: string, token: string) {
    try {
      let initialInfoInfractor: IRuntResponse;

      const bodyInitial: any = {
        vehiculoPlaca: plate
      }

      let tokenRunt = await this.privateApi.tokenRunt(token);
 
      if (Number(tokenRunt.codigoRespuesta) === constants.HTTP_STATUS_OK) {
        const tokenR = `Bearer ${ tokenRunt.token }`;
        initialInfoInfractor = await this.privateApi.consultaRunt(bodyInitial, tokenR, token);

        if (!initialInfoInfractor) {
          throw new BadRequestException('Servicio del runt no responde - RUNT');
        }

        bodyInitial['idtipodocumento'] = initialInfoInfractor.listaPropietarios[0].tipoDoc;
        bodyInitial['nroDocumentoPersona'] = initialInfoInfractor.listaPropietarios[0].numDoc;

        initialInfoInfractor = await this.privateApi.consultaRunt(bodyInitial, tokenR, token);
        if (!initialInfoInfractor) {
          throw new BadRequestException('Servicio del runt no responde - RUNT PARTE 2');
        }
      } else {
        
          throw new BadRequestException('Servicio del runt no responde - RUNT PARTE 2');
      }

      return initialInfoInfractor

    } catch (error) {
      this.logger.error(`getInfoPlate - getplateinfo- ${error}`);
      handleDbException(error);
    }


  }

  async update(id: number, updateCertifySubpoenaDto: UpdateCertifySubpoenaDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await this.findOne(id);
      const subpoenaUpdated = await this.subpoenaRespository.preload({
        id,
        update_date: new Date() as any,
        ...updateCertifySubpoenaDto
      });

      if (!subpoenaUpdated) throw new NotFoundException(`The subpoena with ${id} does not exist`);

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

  async certifySubpoena(id: number, updateCertifySubpoenaDto: UpdateCertifySubpoenaDto, token: string, user: User, subpoenaService: CreateSubpoenaService) {
    const { idSecretary, base_subpoena, infractionsCode } = updateCertifySubpoenaDto;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // validacion de la secretaria
      const validSecretary = await this.secretaryRespository.findOneBy({ id: idSecretary });
      if (!validSecretary) throw new NotFoundException(`The Secretarie does not exists`);

      const rangeFind = await this.rangoRespository.findAndCount({
        relations: {
          secretaries_id: true,
        },
        where: {
          status: true,
          secretaries_id: {
            id: idSecretary
          }
        },
        order: {
          creation_date: {
            direction: 'DESC'
          }
        },
        take: 1
      });

      if (rangeFind[1] === 0) throw new BadRequestException(`Esta secretaria no cuenta con rangos - crear un nuevo rango`);
      const idRange = rangeFind[0][0].id;

      const originalRanges: any = rangeFind[0][0].ranges;
      const filterRangesExcluded = originalRanges.filter(range => !range.excluded).filter(range => !range.used);

      const idRangeTaked = filterRangesExcluded[0].number;
      // Asignacion del id del comparendo al rango
      const newFilterRange = [{
        ...filterRangesExcluded[0],
        id_comparendo: id,
        used: true,
      }];
      const unionNewRanges = _.unionBy(newFilterRange, filterRangesExcluded, 'id')
      const unionOriginalRanges: any = _.unionBy(unionNewRanges, originalRanges, 'id');
      // UPDATE del id del comparende en los rangos
      const rangeUpdate = await this.rangoRespository.preload({
        id: idRange,
        ranges: unionOriginalRanges
      });


      if (!rangeUpdate) throw new NotFoundException(`The ranges with ${id} does not exist`);
      await queryRunner.manager.save(rangeUpdate);
      // UPDATE del rango en la tabla comparendos
      const updatedRange = new Rango();
      updatedRange.id = idRange;
      const subpoenaUpdate = await this.subpoenaRespository.preload({
        id,
        range_id: idRangeTaked,
        rango_id: updatedRange,
        state: 3
      })
      if (!subpoenaUpdate) throw new NotFoundException(`The subpoena with ${id} does not exist`);
      await queryRunner.manager.save(subpoenaUpdate);
      await queryRunner.commitTransaction();

      const rangeFind2 = await this.rangoRespository.findAndCount({
        relations: {
          secretaries_id: true,
        },
        where: {
          status: true,
          secretaries_id: {
            id: idSecretary
          }
        },
        order: {
          creation_date: {
            direction: 'DESC'
          }
        },
        take: 1
      });

      const originalRanges2: any = rangeFind2[0][0].ranges;
      const filterRangesExcluded2 = originalRanges2.filter(range => !range.excluded).filter(range => !range.used);

      if (filterRangesExcluded2.length === 0) {
        await this.rangoRespository
          .createQueryBuilder()
          .update()
          .set({ status: false })
          .where("id = :id", { id: rangeFind2[0][0].id })
          .execute()
      }

      const dataInfractions: any = await subpoenaService.findOne(+id);
      const userInfo = await this.userRespository.findOneBy({ id: user.id });
      const filterName = `${userInfo.name} ${userInfo.last_name}`;
      const files = dataInfractions.settings.files.filter(data => data.path.trim().split('/')[5].split('.')[1] !== 'pdf');
      const filesPdf = dataInfractions.settings.files.filter(data => data.path.trim().split('/')[5].split('.')[1] === 'pdf');
      const userData: any = new User();
      userData.id = user.id;

      const userFilesInfo = await this.userFilesRespository.find({
        where: {
          user: userData
        }
      });
      const filterFiles = userFilesInfo.filter(data => data.type === 'sign')[0].path;
      const bodyToPdf = {
        "idComparendo": id.toString(),
        "filePathPdf": filesPdf[0].path,
        "range_number": idRangeTaked.toString(),
        "idComparendoFolderS3": base_subpoena.toString(),
        "infractionsCode": infractionsCode,
        "user_agent_info": {
          "name": filterName.toUpperCase(),
          "agent_plate": userInfo.agent_plate,
          "secretarie_name": validSecretary.name,
          "firma_file": filterFiles
        }
      }

      const creationPdf = await this.pdfApi.sendToCertifyPdtSubpoena(bodyToPdf, token);
      files.push(creationPdf);
      await subpoenaService.updateUrls(id, files)
      await this.updateState(id, CERTIFIEDSUBPOENA, subpoenaService)
      await this.saveCertifiedByUserId(id, user.id);
      return { status: true };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Error in change state to subpoena certify - ${error}`);
      handleDbException(error);
    } finally {
      await queryRunner.release();
    }
  }

  async decertifiedSubpoena(id: number, bodyToCreate: UpdateCreateSubpoenaDto, token: string, user: User, subpoenaService: CreateSubpoenaService) {
    console.log("🚀 ~ CertifySubpoenaServic ~ decertifiedSubpoena ~ bodyToCreate:", bodyToCreate)
    const { numberPlate, files, rangeIdDb, rangeNumber, infractionsCode, infractionDescription } = bodyToCreate;
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      console.log('entre a desertifcar');
      await subpoenaService.findOne(id);
      const findRange: any = await this.rangoRespository.findOneBy({ id: rangeIdDb });

      const freeRange = findRange.ranges.map((range) => {
        let newRange = { ...range }
        if (range.number === rangeNumber) {
          newRange = {
            ...range,
            used: false,
            id_comparendo: null,
          }
        }
        return newRange
      });

      const rangeUpdate = await this.rangoRespository.preload({
        id: rangeIdDb,
        ranges: freeRange
      });

      if (!rangeUpdate) throw new NotFoundException(`The ranges with ${id} does not exist`);
      await queryRunner.manager.save(rangeUpdate);

      const subpoenaUpdate = await this.subpoenaRespository.preload({
        id,
        state: 2,
        range_id: null,
        rango_id: null,
        occupied: false
      });
      if (!subpoenaUpdate) throw new NotFoundException(`The subpoena with ${id} does not exist`);
      await queryRunner.manager.save(subpoenaUpdate);
      await queryRunner.commitTransaction();

      const supoenaClss: any = new Subpoena();
      supoenaClss.id = id
      const inforInfractor = await this.infractorRespository.findOneBy({ subpoenaInfo: supoenaClss });
      const parseFiles = JSON.parse(files)
      const allFiles: any = parseFiles.filter((data: any) => data.path.trim().split('/')[5].split('.')[1] !== 'pdf');
      const filesPdf: any = parseFiles.filter((data: any) => data.path.trim().split('/')[5].split('.')[1] === 'pdf');

      const bodyToPdf = {
        "idComparendo": id.toString(),
        "filePathPdf": filesPdf[0].path,
        "infractionsCode": infractionsCode,
        "plate": numberPlate,
        "infoComparendo": inforInfractor.settigns,
        "descriptionInfractions": infractionDescription,
        "idComparendoFolderS3": id.toString(),
        "isDecertificate": true
      }

      const creationPdf = await this.pdfApi.editPdtSubpoena(bodyToPdf, token);
      allFiles.push(creationPdf);
      await subpoenaService.updateUrls(id, allFiles)
      return;
    } catch (error) {
      console.log("🚀 ~ CertifySubpoenaService ~ decertifiedSubpoena ~ error:", error)
      await queryRunner.rollbackTransaction();
      this.logger.error(`Error in change state to subpoena certify - ${error}`);
      handleDbException(error);
    } finally {
      await queryRunner.release();
    }
  }

  async loginRunt(tokenApp: string) {
    let token = '';
    try {
      token = await this.cacheManager.get('runtToken');

      if (!token) {
        let tokenRunt = await this.privateApi.tokenRunt(tokenApp);
        await this.cacheManager.set('runtToken', tokenRunt.token);
        token = tokenRunt.token;
      }

      return token
    } catch (error) {
      handleDbException(error);
    }
  }


  async findInfractionByName(name: string) {
    name = name.toUpperCase();
    let infraction = await this.infractionRespository.findOneBy({ code: name });
    if (!infraction) throw new NotFoundException(`The Infractions ${name} does not exists`);
    return infraction;
  }
}
