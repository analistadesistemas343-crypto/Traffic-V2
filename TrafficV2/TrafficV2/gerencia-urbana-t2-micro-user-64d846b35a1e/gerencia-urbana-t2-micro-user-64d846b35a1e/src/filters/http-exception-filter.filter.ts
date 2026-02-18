import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';
import { EntityNotFoundError, QueryFailedError } from 'typeorm';

@Catch(QueryFailedError, EntityNotFoundError, HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException , host: ArgumentsHost) { 
    console.log("🚀 ~ HttpExceptionFilter ~ host:", host)
    console.log("🚀 ~ HttpExceptionFilter ~ exception:", exception)
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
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

    response
      .status(status)
      .json(reponseJson);
  }
}
