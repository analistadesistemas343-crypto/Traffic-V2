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
export class PrivateApi {
    private readonly logger = new Logger('PrivateApi');
    
    private readonly bypass = process.env.API_CORE;

    // private bypass = 'https://trafficonpremise.trafficsoft.co/v1/core/api';

    constructor(private readonly httpService: HttpService) {
    }

    /**
     * generarTokenRunt
     */
    public async tokenRunt(token: string) {
        try {
            const url = `${ this.bypass }/createSubpoena/runt/token`;
            return await new Promise<any>((resolve, reject) => {
                this.httpService.get(url, {
                    headers: {
                        "Authorization": token
                    }
                }).
                    pipe(
                        catchError((err): any => {
                            if (err) throw new BadRequestException(`Error ejecutando la consulta al Runt por la api privada`);

                            // Reject with the custom error response
                            reject(null);
                            return throwError(() => err); 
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
            // return handleDbException(error); // Or return a default/fallback response
            return handleDbException(error); // Or return a default/fallback response
        }

    }

    public async consultaRunt(body: any, token: string, tokenServer: string) {
        const url = `${ this.bypass }/createSubpoena/runt/plate`;
        try {
            return await new Promise<any>((resolve, reject) => {
                this.httpService.post(url, body, {
                    headers: {
                        "Authorization": tokenServer,
                        "x-runt": token
                    }
                })
                .pipe(
                    catchError((err): any => {
                        // Log the error details and return an empty or default response
                        if (err) throw new BadRequestException(`Se obtuvo conexión
                        con el RUNT, Error en consulta de información de la placa en la API INTERNA, valide más tarde`);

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
                        reject(err); // Reject with the error if it reaches here
                    },
                });
            });
        } catch (error) {
            // Log and handle any unexpected errors here to prevent app crashes
            console.error('Unexpected error getInformacion from private api:', error);
            return handleDbException(error); // Or return a default/fallback response
        }
    }
}