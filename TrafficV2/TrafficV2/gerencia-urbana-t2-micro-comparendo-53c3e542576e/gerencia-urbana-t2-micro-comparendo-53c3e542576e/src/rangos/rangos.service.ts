import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateRangoDto } from './dto/create-rango.dto';
import { UpdateRangoDto } from './dto/update-rango.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { range, handleDbException, paginateResponse, rangeupdated } from '../helpers/funtions';
import * as _ from 'lodash';
import { SecretariasService } from '../secretarias/secretarias.service';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Rango } from './entities/rango.entity';
import { Secretaria } from '../secretarias/entities/secretaria.entity';
import { User } from '../auth/entities/user.entity';

@Injectable()
export class RangosService {
  private readonly logger = new Logger('RangosService');

  constructor(
    @InjectRepository(Rango)
    private readonly rangoRespository: Repository<Rango>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly secretariaService: SecretariasService,
    private readonly dataSource: DataSource,
  ) {}

  async create(createRangoDto: CreateRangoDto) {
    
    let { initial_range, final_range, secretarie_id, state } = createRangoDto;
    initial_range = BigInt(initial_range) as any;
    final_range = BigInt(final_range) as any;
    if (initial_range >= final_range) throw new BadRequestException(`El numero inicial no puede ser mayor o igual al numero final`);

    if (final_range <= initial_range) throw new BadRequestException(`El numero final no puede ser menor o igual al numero inicial`);

    try {
      const data: any = range(initial_range, final_range);
      // console.log('->',data);
      await this.secretariaService.findOne(secretarie_id);
      const secretariaInsert = new Secretaria();
      secretariaInsert.id = secretarie_id;

      const creationRango = this.rangoRespository.create({
        initial_range: initial_range.toString(),
        final_range: final_range.toString(),
        secretaries_id: secretariaInsert,
        status: state,
        ranges: data
      });
      await this.rangoRespository.save(creationRango);

      return;
    } catch (error) {
      this.logger.error(`Error in creation range error - ${error}`);
      handleDbException(error);
    }

    return ;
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

    const range = await this.rangoRespository.findAndCount({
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
    // initial_range, final_range, ranges, secretaries_id, creation_date
    const keysFromRange = range[0].map(r => {
      let [id, initial_range, final_range, status,creation_date] = Object.keys(r);
      return [id = 'Id', initial_range ='Rango_Inicial', final_range= 'Rango_Final', status = 'Estado', creation_date = 'FechaCreacion', 'Acciones'];
    })[0];

    const dataSource = range[0].map(async (range) => {

      const usedRangesTotal = _.filter(range.ranges, {'used': true } as any).length;
      const notUsedRangesTotal = _.filter(range.ranges, {'used': false } as any).length;
      const excludedRange = _.filter(range.ranges, {'excluded': true } as any).length;
      const headerDashboardRanges = ['id', 'number', 'used', 'excluded', 'id_comparendo', 'created'];
      const headerDashboardRanges2 = ['id', 'number', 'created'];
      const rangesExcluded = _.filter(range.ranges, {'excluded': true } as any)

      return {
        Id: range.id,
        Rango_Inicial: range.initial_range,
        Rango_Final: range.final_range,
        Estado: range.status ? 'Sin bloquear': 'Bloqueado',
        status: range.status,
        FechaCreacion: range.creation_date,
        rangos: range.ranges,
        excludeRanges: rangesExcluded,
        used: usedRangesTotal,
        notUsed: notUsedRangesTotal,
        excludedRange: excludedRange,
        city: range.secretaries_id.name,
        numberTotal: _.size(range.ranges),
        headerDashboard: headerDashboardRanges,
        headerDashboard2: headerDashboardRanges2
      }
    });

    const newDataSource = await Promise.all(dataSource)
    .then(result => result)

    range[0] = newDataSource as any;
    range.push(keysFromRange as any);

    return paginateResponse(range, page, take);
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

    let rango = await this.rangoRespository.findOne({
      where: {
        id: id,
        secretaries_id: {
          id: secretarieId
        }
      },
      relations: ['secretaries_id']
    });

    if (!rango) throw new NotFoundException(`The range with id ${id} does not exists or does not belong to your secretaria`);
    return rango;
  }

  async update(id: number, updateRangoDto: UpdateRangoDto, user: User) {

    let { initial_range, final_range, ...rest } = updateRangoDto;
    initial_range = BigInt(initial_range) as any;
    final_range = BigInt(final_range) as any;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const range: any = await this.findOne(id, user);
    const rangesNewExcludes = rangeupdated(initial_range, final_range);
    const newr = _.compact(_.map(range.ranges, (r: any) => {
      for (const rnE of rangesNewExcludes) {
        if (rnE.number === r.number) {
          return {
            ...r,
            ...rnE,
          }
        }
      }
    }));
    const unionRangesModify = _.orderBy(_.unionBy(newr, range.ranges, 'number'), ['id'], ['asc']);
    const rangeUpdated = await this.rangoRespository.preload({
      id,
      ranges: unionRangesModify as any
    });

    try {
      await queryRunner.manager.save( rangeUpdated );
      await queryRunner.commitTransaction();
      await queryRunner.release();
      return;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error(error)
      handleDbException(error);
    }
  }

  async changeStatus(id: number, body: UpdateRangoDto, user: User) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const range: any = await this.findOne(id, user);
    const rangeUpdated = await this.rangoRespository.preload({
      id,
      status: body.state
    });

    try {
      await queryRunner.manager.save( rangeUpdated );
      await queryRunner.commitTransaction();
      await queryRunner.release();
      return;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error(error)
      handleDbException(error);
    }
  }
}
