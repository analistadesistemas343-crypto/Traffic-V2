import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateInfraccioneDto } from './dto/create-infraccione.dto';
import { UpdateInfraccioneDto } from './dto/update-infraccione.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Infraccion } from './entities/infraccione.entity';
import { Repository, DataSource } from 'typeorm';
import { handleDbException, paginateResponse } from '../helpers/funtions';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class InfraccionesService {
  private readonly logger = new Logger('InfraccionesService');

  constructor(
    @InjectRepository(Infraccion)
    private readonly infractionRespository: Repository<Infraccion>,
    private readonly dataSource: DataSource,
  ) {

  }

  async create(createInfraccioneDto: CreateInfraccioneDto) {
    try {
      const creationSecretaria = this.infractionRespository.create(createInfraccioneDto);
      await this.infractionRespository.save(creationSecretaria);
      return;
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    const pagination = paginationDto;

    const take = pagination.limit || 10
    const page = pagination.offset || 1;
    const skip = (page - 1) * take;


    const infractions = await this.infractionRespository.findAndCount(
      {
        order: { id: "ASC" },
        take: take,
        skip: skip,
      }
    )

    const keysFromInfractions = infractions[0].map(r => {
      let [id, description, value, interval_days, , creation_date, code] = Object.keys(r);
      return [id = 'Id', code = 'Codigo', description = 'Descripcion', value = 'Valor', interval_days = 'Intervalo_de_dias', creation_date = 'Creado', 'Acciones'];
    })[0];

    const dataSource = infractions[0].map(async (infractions) => {

      return {
        Id: infractions.id,
        Codigo: infractions.code,
        Descripcion: infractions.description,
        Valor: infractions.value,
        ['Intervalo_de_dias']: infractions.interval_days,
        Creado: infractions.creation_date,
        status: infractions.status
      }

    });

    const newDataSource = await Promise.all(dataSource)
      .then(result => result)

    infractions[0] = newDataSource as any;
    infractions.push(keysFromInfractions as any);

    return paginateResponse(infractions, page, take);
  }

  async findOne(id: number) {
    let infraction = await this.infractionRespository.findOneBy({ id });
    if (!infraction) throw new NotFoundException(`The Secretarie with ${id} does not exists`);
    return infraction;
  }

  async findOneByName(name: string) {
    console.log("🚀 ~ file: infracciones.service.ts:84 ~ InfraccionesService ~ findOneByName ~ name:", name)
    name = name.toUpperCase();
    let infraction = await this.infractionRespository.findOneBy({ code: name });
    if (!infraction) throw new NotFoundException(`The Secretarie with ${name} does not exists`);
    return infraction;
  }

  async update(id: number, updateInfraccioneDto: UpdateInfraccioneDto) {
    // const { , ...rest } = updateInfraccioneDto;


    await this.findOne(id);

    const infractionUpdated = await this.infractionRespository.preload({
      id,
      update_date: new Date() as any,
      ...updateInfraccioneDto
    });

    if (!infractionUpdated) throw new NotFoundException(`The infraction does not exist`);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.save(infractionUpdated);
      await queryRunner.commitTransaction();
      await queryRunner.release();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error(error)
      handleDbException(error);
    }
  }

  async getAllInfractions() {
    return (await this.infractionRespository.find()).map(result => {
      return {
        id: result.id,
        name: `${result.code}|${result.description}`
      }
    })
  }

}
