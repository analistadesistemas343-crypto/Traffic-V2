import { Injectable, NotFoundException, Logger, BadRequestException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { catchError, of as observableOf, retry, mergeMap, throwError} from 'rxjs';
import { handleDbException } from '../helpers/funtions';
import { constants } from 'http2';
import * as https from "https";

const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
  });

// @Injectable()
export class RuntApi {
    private readonly logger = new Logger('RuntApi');

    private readonly url = process.env.API_RUNT;

    constructor(private readonly httpService: HttpService) {
    }

    /**
     * generarTokenRunt
     */
    public async tokenRunt() {
        const url = `${ this.url }/seguridad/generarToken`;
        try {
            return await new Promise<any>((resolve, reject) => {
                this.httpService
                    .post(
                        url,
                        {},
                        {
                            headers: {
                                'X-Runt-Id-Usuario': process.env.API_RUNT_X_ID_RUNT_USER,
                                'X-Runt-Imei': process.env.API_RUNT_X_IMEI,
                                'Content-Type': 'application/json',
                            },
                            httpsAgent,
                        },
                    )
                    .pipe(
                        catchError((err): any => {
                            this.logger.error(err);
                            // Log the error details and return an empty or default response
                            if (err) throw new BadRequestException(`No se pudo conectar al servidor del RUNT, valide más tarde - ${JSON.stringify(err)}`,);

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
            // Log and handle any unexpected errors here to prevent app crashes
            console.error('Unexpected error in tokenRunt:', error);
            return handleDbException(error); // Or return a default/fallback response
        }
    }


    public async consultaRunt(body: any, token: string) {
        const url = `${ this.url }/consulta/getInformacion`;
        try {
            return await new Promise<any>((resolve, reject) => {
                this.httpService.post(url, body, {
                    headers: {
                        "X-Runt-Id-Usuario": process.env.API_RUNT_X_ID_RUNT_USER,
                        "X-Runt-Imei": process.env.API_RUNT_X_IMEI,
                        "Content-Type": "application/json",
                        "Authorization": token
                    },
                    httpsAgent
                })
                .pipe(
                    catchError((err): any => {
                        // Log the error details and return an empty or default response
                        if (err) throw new BadRequestException(`Se obtuvo conexión
                        con el RUNT, Error en consulta de información de la placa, valide más tarde`);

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
            // Log and handle any unexpected errors here to prevent app crashes
            console.error('Unexpected error getInformacion:', error);
            return handleDbException(error); // Or return a default/fallback response
        }
    }
}