import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateInfractorDto } from './dto/create-infractor.dto';
import { UpdateInfractorDto } from './dto/update-infractor.dto';
import { Infractor } from './entities/infractor.entity';
import { Repository } from 'typeorm';
import { CreateSubpoenaService } from '../create-subpoena/create-subpoena.service';
import { handleDbException } from '../helpers/funtions';
import { Subpoena } from '../create-subpoena/entities/create-subpoena.entity';

@Injectable()
export class InfractorService {
  private readonly logger = new Logger('InfractorService');

  constructor(
    @InjectRepository(Infractor)
    private readonly infractorRespository: Repository<Infractor>,
    // private readonly createSubpoenaService:CreateSubpoenaService
  ) {
    
  }


  async create(createInfractorDto: CreateInfractorDto, createSubpoenaService:CreateSubpoenaService) {
    const { subpoenaId, ...rest } = createInfractorDto
    try {
      await createSubpoenaService.findOne(subpoenaId);

      const subpoenaInsert = new Subpoena();
      subpoenaInsert.id = subpoenaId; 

      const dataToInfractor =  this.infractorRespository.create({
        subpoenaInfo: subpoenaInsert,
        ...rest
      });
      await this.infractorRespository.save(dataToInfractor);
      return;
    } catch (error) {
      this.logger.error(error)
      handleDbException(error);
    }
  }

  findAll() {
    return `This action returns all infractor`;
  }

  findOne(id: number) {
    return `This action returns a #${id} infractor`;
  }

  update(id: number, updateInfractorDto: UpdateInfractorDto) {
    return `This action updates a #${id} infractor`;
  }

  remove(id: number) {
    return `This action removes a #${id} infractor`;
  }
}
