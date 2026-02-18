import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { catchError, of as observableOf, retry, mergeMap, throwError} from 'rxjs';
import { handleDbException } from '../helpers/funtions';
import { constants } from 'http2';
import * as https from "https";

const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
  });

// @Injectable()
export class InternalApi {
    private readonly logger = new Logger('InternalApi');
    
    private readonly bypass = process.env.API_CORE;

    constructor(private readonly httpService: HttpService) {
    }

    /**
     * generarTokenRunt
     */
    public async tokenRunt(token: string) {
        const url = `${ this.bypass }/createSubpoena/runt/token`;
        try {
            this.logger.log("url:", url);
            return await new Promise<any>((resolve, reject) => {
                this.httpService.get(url, {
                    headers: {
                        "Authorization": token
                    }
                })
                .pipe(
                    catchError((err): any => {
                        // Log the error details and return an empty or default response
                        if (err) throw new BadRequestException(`No se pudo conectar al servidor del RUNT, valide más tarde`);

                        // Reject with the custom error response
                        reject(null);
                        return throwError(() => err); 

                        // Ensure the pipeline returns an observable
                    }),
                )
                .subscribe({
                    next: (res: any) => {
                        resolve(res.data);
                    },
                    error: (err: any) => {
                        // handleDbException(err);
                        
                        reject(err); // Reject with the error if it reaches here
                    },
                });
            });
        } catch (error) {
            this.logger.error('Error en la consulta al runt' + error);
            handleDbException(error)
        }
    }


    public async consultaRunt(body: any, token: string, tokenServer: string) {
        const url = `${ this.bypass }/createSubpoena/runt/plate`;
        try {
            return await new Promise<any>((resolve, reject) => {
                this.httpService.post(url, body, {
                    headers: {
                        "Authorization": tokenServer,
                        "x-runt": `Bearer ${token}`
                    }
                }).
                pipe(
                    catchError((err): any => {
                        this.logger.log("Error - catchError:", err);

                        // Log the error details and return an empty or default response
                        if (err) throw new BadRequestException(`No se pudo conectar al servidor del RUNT, valide más tarde`);

                        // Reject with the custom error response
                        reject(null);
                        return throwError(() => err); 

                        // Ensure the pipeline returns an observable
                    }),
                )
                .subscribe({
                    next: (res: any) => {
                        resolve(res.data);
                    },
                    error: (err: any) => {
                        this.logger.log("Error - subscribe:", err);

                        // handleDbException(err);
                        
                        reject(err); // Reject with the error if it reaches here
                    },
                });
            });
        } catch (error) {
            this.logger.error('Error en la consulta al runt' + error);
            handleDbException(error)
        }
    }
}