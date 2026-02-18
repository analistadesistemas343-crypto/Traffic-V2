import { Injectable, Logger, NotFoundException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { CreateWhitelistDto } from './dto/create-whitelist.dto';
import { UpdateWhitelistDto } from './dto/update-whitelist.dto';
import { Repository, DataSource } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { handleDbException, paginateResponse } from '../helpers/funtions';
import { Whitelist } from './entities/whitelist.entity';
import { Secretaria } from '../secretarias/entities/secretaria.entity';
import { SecretariasService } from '../secretarias/secretarias.service';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class WhitelistService {

  private readonly logger = new Logger('WhitelistService');

  constructor(
    @InjectRepository(Whitelist)
    private readonly whiteListRespository: Repository<Whitelist>,
    private readonly dataSource: DataSource,
    private readonly secretariaService: SecretariasService
  ) {
    
  }

  async create(createWhitelistDto: CreateWhitelistDto) {
    const {secretarie_id, plate, observation} = createWhitelistDto;
    try {      
      await this.secretariaService.findOne(secretarie_id);

      const secretariaInsert = new Secretaria();
      
      secretariaInsert.id = secretarie_id;
      
      const creationWhiteListPlate = this.whiteListRespository.create({
        secretaries: secretariaInsert,
        plate,
        observation
      });
  
      await this.whiteListRespository.save(creationWhiteListPlate);
      return;
    } catch (error) {
      this.logger.error(`Error in creation whitelist error - ${error}`);
      handleDbException(error);
    }

  }

  async findAll(paginationDto: PaginationDto) {
    const pagination = paginationDto;

    const take = pagination.limit || 10
    const page = pagination.offset || 1;
    const skip = (page - 1) * take;

    const whiteListPlates = await this.whiteListRespository.
    findAndCount(
      {
        order: { id: "ASC" },
        take: take,
        skip: skip,
        relations: {
          secretaries: true
        }
      }
    )

    const keysFromWhiteList = whiteListPlates[0].map(r => {
      let [id, observation, plate, creation_date] = Object.keys(r);
      return [id = 'Id', 'Ciudad', plate = 'Placa', creation_date = 'FechaCreacion', 'Acciones'];
    })[0];

    const dataSource = whiteListPlates[0].map(async (whiteList) => {
      return {
        Id: whiteList.id,
        Ciudad: whiteList.secretaries.settings.city,
        secretarie_id: whiteList.secretaries.id,
        Placa: whiteList.plate,
        FechaCreacion: whiteList.creation_date,
        observacion: whiteList.observation
      }
    });

    const newDataSource = await Promise.all(dataSource)
    .then(result => result)

    whiteListPlates[0] = newDataSource as any;
    whiteListPlates.push(keysFromWhiteList as any);

    return paginateResponse(whiteListPlates, page, take);
  }

  async findOne(id: number) {
    let whiteListPlate = await this.whiteListRespository.findOneBy({ id });
    if (!whiteListPlate) throw new NotFoundException(`The WhiteList plate with id ${id} does not exists`);
    return whiteListPlate;
  }

  async findOneByPlate(plate: string) {
    plate = plate.toUpperCase();
    let whiteListPlate = await this.whiteListRespository.findOneBy({ plate });
    return whiteListPlate;
  }

  async update(id: number, updateWhitelistDto: UpdateWhitelistDto) {
    const { secretarie_id, plate } = updateWhitelistDto;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await this.findOne(id);

      const validSecretaries = await this.secretariaService.findOne(secretarie_id);

      if (!validSecretaries) throw new NotFoundException(`The secretarie does not exist`);

      const secretarie = new Secretaria();
      secretarie.id = secretarie_id;

      const whiteListPlateUpdated = await this.whiteListRespository.preload({
        id,
        update_date: new Date() as any,
        secretaries: secretarie,
        ...updateWhitelistDto
      });

      if (!whiteListPlateUpdated) throw new NotFoundException(`The plate with ${ id } does not exist`);


      await queryRunner.manager.save(whiteListPlateUpdated);
      await queryRunner.commitTransaction();
      await queryRunner.release();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.logger.error(error)
      handleDbException(error);
    }
  }
}
