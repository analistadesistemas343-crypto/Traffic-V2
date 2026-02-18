import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { catchError, of as observableOf } from 'rxjs';
import { handleDbException } from '../helpers/funtions';



// @Injectable()
export class ComparendosApi {
    private readonly logger = new Logger('ComparendosApi');

    private url = process.env.API_PARAMETROS;


    constructor(private readonly httpService: HttpService) {
    }

    // TODO: apunta a base de datos.
    public async whiteListPlate(plate: string, token: string) {
        plate = plate.toUpperCase();
        const url = `${ this.url }/whitelist/${plate}/plate`
        try {
            return await new Promise<any>((resolve) => {
                this.httpService.get(url,{
                    headers: {
                        Authorization: token
                    }
                }).
                    pipe(
                        catchError((err): any => {
                            this.logger.error(`Error in upload file error - ${err}`);
                            handleDbException(err);
                        })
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

    public async getInfractionsByName(name: string, token: string) {
        name = name.toUpperCase();
        const url = `${ this.url }/infracciones/${name}/name`;
        try {
            return await new Promise<any>((resolve) => {
                this.httpService.get(url,{
                    headers: {
                        Authorization: token
                    }
                }).
                    pipe(
                        catchError((err): any => {
                            this.logger.error(`Error in upload file error - ${err}`);
                            handleDbException(err);
                        })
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

}