import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Request, Response } from 'express';
import { Log } from '../logs/entities/log.entity';
import { EntityNotFoundError, QueryFailedError, Repository } from 'typeorm';

@Catch(QueryFailedError, EntityNotFoundError, HttpException)
export class HttpExceptionFilter implements ExceptionFilter {


  constructor(
    @InjectRepository(Log)
    private readonly logRepository: Repository<Log>
  ) {}

  async catch(exception: HttpException , host: ArgumentsHost) { 
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const traceId = request.headers['x-trace-id'];
    let status: any = '';
    let reponseJson = {
      statusCode: 500,
      message: 'Uknown Error',
      reason: 'Unexpected Error',
      timestamp: new Date().toISOString(),
      path: request.url,
    };
    console.log(exception.message);
    if ( exception.hasOwnProperty('query') ) {
      status = 500;
      reponseJson = {
        statusCode: 500,
        message: exception.message,
        reason: exception.message,
        timestamp: new Date().toISOString(),
        path: request.url,
      }
    }  else if (exception['code'] === 'ECONNABORTED' ) {
      reponseJson = {
        statusCode: 504,
        message: 'Timeout',
        reason: 'Timeout - In request',
        timestamp: new Date().toISOString(),
        path: request.url,
      }
    }
    else {
      const filterMessage = {
        'Bad Request Exception': 'Valida informacion registrada',
      }

      status = exception?.getStatus() || 500;
      reponseJson = {
        statusCode: status,
        message: exception.message,
        reason: exception?.getResponse() as any || 'Error no identificado',
        timestamp: new Date().toISOString(),
        path: request.url,
      }
    }
    const microservice = "t2-micro-login"

    const logFormCrate: any = {
      status: reponseJson.statusCode,
      message: reponseJson.message,
      settings: reponseJson.reason,
      path: reponseJson.path,
      request_id: traceId,
      microservice
    }

    const user: any = this.logRepository.create(logFormCrate);
    
    await this.logRepository.save(user);

    response
      .status(status)
      .json(reponseJson);
  }
}
