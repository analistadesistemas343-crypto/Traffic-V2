import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { catchError, of as observableOf, retry, mergeMap, throwError } from 'rxjs';
import { handleDbException } from '../helpers/funtions';
import { constants } from 'http2';



// @Injectable()
export class MovilizaApi {
    private readonly logger = new Logger('MovilizaApi');

    private url = process.env.MOVILIZA_API;

    constructor(private readonly httpService: HttpService) {
    }

    /**
     * Send info to moviliza
     */
    public async sendToMoliza(body) {
        const url = `${this.url}wsdl`;
        try {
            return await new Promise<any>((resolve) => {
                if (!process.env.CREATE_IN_MOVILIZA) {
                    console.log('aqui1');
                    this.httpService.post(url, body).
                        pipe(
                            mergeMap(val => val.status !== constants.HTTP_STATUS_OK ? throwError(() => 'Fallo el envio a moviliza') : observableOf(val)),
                            retry(3)
                        )
                        .subscribe((res: any) => {
                            resolve(res.data);
                        })
                } else {
                    console.log('aqui2');

                    resolve({ "return": { "archivo": "Comparendo", "cargados": "1", "consecutivoCarga": "1696871744351", "descripcion": "Carga Exitosa", "idFuncionario": "cucutaws", "idSecretaria": "54001000" } })
                }
            });
        } catch (error) {
            this.logger.error('Error en la consulta al runyt' + error);
            handleDbException(error)
        }
    }
}