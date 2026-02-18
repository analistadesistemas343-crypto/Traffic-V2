import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { catchError, of as observableOf, retry, mergeMap, throwError} from 'rxjs';
import { handleDbException } from '../helpers/funtions';
import { constants } from 'http2';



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
            console.log("🚀 ~ RuntApi ~ tokenRunt ~ url:", url)
            return await new Promise<any>((resolve) => {
                this.httpService.post(url,{},{
                    headers: {
                        "X-Runt-Id-Usuario": process.env.API_RUNT_X_ID_RUNT_USER,
                        "X-Runt-Imei": process.env.API_RUNT_X_IMEI,
                        "Content-Type": 'application/json'
                    }
                }).
                    pipe(
                        mergeMap(val => val.status !== constants.HTTP_STATUS_OK ? throwError(() => 'Fallo en consulta al runt') : observableOf(val)),
                        retry(3) 
                    )
                    .subscribe((res: any) => {
                        resolve(res.data);
                    })
            });
        } catch (error) {
            this.logger.error('Error en la consulta al runyt' + error);
            handleDbException(error)
        }
    }


    public async consultaRunt(body: any, token: string) {
        const url = `${ this.url }/consulta/getInformacion`;
        try {
            return await new Promise<any>((resolve) => {
                this.httpService.post(url, body, {
                    headers: {
                        "X-Runt-Id-Usuario": process.env.API_RUNT_X_ID_RUNT_USER,
                        "X-Runt-Imei": process.env.API_RUNT_X_IMEI,
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                }).
                    pipe(
                        catchError((err): any => {
                            this.logger.error(`Fallo en la consulta al RUNT, Valida nuevamente - ${err}`);
                            handleDbException(err);
                        }),
                    )
                    .subscribe((res: any) => {
                        resolve(res.data);
                    })
            });
        } catch (error) {
            this.logger.error('Error en la consulta al runt' + error);
            handleDbException(error)
        }
    }
}