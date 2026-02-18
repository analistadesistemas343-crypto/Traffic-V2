import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateSecretariaDto, UpdateSecretariaDto } from './dto';
import { Secretaria } from './entities/secretaria.entity';
import { PaginationDto } from '../common/dto/pagination.dto';
import { handleDbException, paginateResponse } from '../helpers/funtions';

@Injectable()
export class SecretariasService {

  private readonly logger = new Logger('SecretariasService');

  constructor(
    @InjectRepository(Secretaria)
    private readonly secertariaRespository: Repository<Secretaria>,
    private readonly dataSource: DataSource,
  ) {
    
  }


  async create(createSecretariaDto: CreateSecretariaDto) {
    try {
      const creationSecretaria = this.secertariaRespository.create(createSecretariaDto);
      await this.secertariaRespository.save(creationSecretaria);
      return;
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }

  }

  async insertUrls(urls: any, nit: any) {
    try {

      let secretarie = await this.secertariaRespository.findOneBy( { nit: nit } );
      
      if ( !secretarie ) throw new NotFoundException(`The secretarie with ${ nit } does not exists`);
      
      const newSetting = {
        ...secretarie.settings,
        files: urls.files
      }

      try {
        await this.secertariaRespository
        .createQueryBuilder()
        .update(Secretaria)
        .set({ settings: newSetting })
        .where("nit = :nit", { nit })
        .execute(); 
        return;
      } catch (error) {
        this.logger.error(error)
        handleDbException(error);
      }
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

    const secretarias = await this.secertariaRespository.findAndCount(
      {
        order: { id: "ASC" },
        take: take,
        skip: skip,
        // relations: {
        //   role: true,

        // }
      }
    )

    const keysFromSecretarias = secretarias[0].map(r => {
      let [ id, name, address, nit, email_1, phone ,,creation_date,,...rest ] = Object.keys(r);
      return [id = 'Id', name = 'Nombre', address = 'Direccion', email_1 = 'Email', phone = 'Telefono', 'Email_Comparecer', 'Pagina', 'Por_Comparecer', 'Ciudad', creation_date = 'Creado', 'Acciones' ];
    })[0];



    const dataSource = secretarias[0].map(async(secretaria)=> {


      return {
        Id: secretaria.id,
        Nombre: secretaria.name,
        Direccion: secretaria.address,
        Email: secretaria.email_1,
        Telefono: secretaria.phone,
        Email_Comparecer: secretaria.settings.email_2,
        Pagina: secretaria.settings.page,
        Por_Comparecer: secretaria.settings.comparecer,
        Ciudad: secretaria.settings.city,
        Creado: secretaria.creation_date,
        settings: secretaria.settings,
        nit: secretaria.nit
      }

    });

    const newDataSource = await Promise.all(dataSource)
    .then(result => result)

    secretarias[0] = newDataSource as any;
    secretarias.push(keysFromSecretarias as any);

    return paginateResponse(secretarias, page, take);

  }

  async findOne(id: number) {
    let Secretarie = await this.secertariaRespository.findOneBy( { id } );

    if (!Secretarie ) throw new NotFoundException(`The Secretarie does not exists`);

    return Secretarie;
  }

  async getAllSecretaries() {
    return  (await this.secertariaRespository.find()).map(result => {
      return {
        id: result.id,
        nameDb: result.name,
        nameJSon: result.settings.city
      }
    });
  }

  async update(id: number, updateSecretariaDto: UpdateSecretariaDto) {
    const { settings ,...rest } = updateSecretariaDto;
    
    const secretarie: any = await this.findOne(id);

    const newSettings = {
      ...secretarie.settings,
      ...settings,
    }

    const secretarieUpdated = await this.secertariaRespository.preload({
      id,
      update_date: new Date() as any,
      settings: newSettings,
      ...rest
    });

    if (!secretarieUpdated) throw new NotFoundException(`The Secretarie does not exist`);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.save( secretarieUpdated );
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
