import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException , host: ArgumentsHost) { 
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    let status: any;
    let reponseJson = {
      statusCode: 500,
      message: 'Uknown Error',
      reason: 'Unexpected Error',
      timestamp: new Date().toISOString(),
      path: request.url,
    };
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
      status = exception.getStatus() || 500;
      reponseJson = {
        statusCode: status,
        message: exception.message,
        reason: exception.getResponse() as any || 'Error no identificado',
        timestamp: new Date().toISOString(),
        path: request.url,
      }
    }

    response
      .status(status)
      .json(reponseJson);
  }
}
