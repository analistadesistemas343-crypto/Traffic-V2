import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateLogDto } from './dto/create-log.dto';
import { Log } from './entities/log.entity';
import { Repository } from 'typeorm';

@Injectable()
export class LogsService {
  constructor(
    @InjectRepository(Log)
    private readonly logRepository: Repository<Log>
  ) {}

  async create(reponseJson: any) {
    const microservice = "t2-micro-comparendo"

    const logFormCrate: any = {
      status: reponseJson.statusCode,
      message: reponseJson.message,
      settings: reponseJson.reason,
      path: reponseJson.path,
      request_id: reponseJson.traceId,
      microservice: microservice
    }

    const user: any = this.logRepository.create(logFormCrate);
    
    await this.logRepository.save(user);
  }

  findAll() {
    return `This action returns all logs`;
  }

  findOne(id: number) {
    return `This action returns a #${id} log`;
  }

  update(id: number, updateLogDto: any) {
    return `This action updates a #${id} log`;
  }

  remove(id: number) {
    return `This action removes a #${id} log`;
  }
}
