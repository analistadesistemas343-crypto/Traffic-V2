import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateLogDto } from './dto/create-log.dto';
import { Log } from './entities/log.entity';
import { Repository } from 'typeorm';
import moment from 'moment-timezone';

@Injectable()
export class LogsService {
  constructor(
    @InjectRepository(Log)
    private readonly logRepository: Repository<Log>
  ) {}

  async create(reponseJson: any) {
    const microservice = "t2-micro-core"

    const logFormCrate: any = {
      status: reponseJson.statusCode,
      message: reponseJson.message,
      settings: reponseJson.reason,
      path: reponseJson.path,
      request_id: reponseJson.traceId,
      microservice: microservice
    }

    if (logFormCrate.message.includes("socket.io")) {
      return;
    }

    const user: any = this.logRepository.create(logFormCrate);
    
    await this.logRepository.save(user);
  }
}
