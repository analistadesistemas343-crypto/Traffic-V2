import { Logger, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { handleDbException } from '../helpers/funtions';
import { catchError, throwError } from 'rxjs';



export class CoreApi {
    private readonly logger = new Logger('CoreApi');

    private url = process.env.API_CORE;

    constructor(private readonly httpService: HttpService) {
    }

    async updateUrlsToSubpoena(id, body, token) {
        try {
            return await new Promise((resolve, reject) => {
                this.httpService.patch(`${this.url}/createSubpoena/${id}/urls`, body, {
                    headers: {
                        Authorization: `${token}`
                    }
                }).
                    pipe(
                        catchError((err): any => {
                            // Log the error details and return an empty or default response
                            if (err) throw new BadRequestException(`Error en servicio core - Actualizando urls.`);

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
            console.error('Unexpected error in updateUrlsToSubpoena:', error);
            handleDbException(error)
        }
    }

    async updateStepsToSubpoena(id, step, token) {
        try {
            return await new Promise((resolve, reject) => {
                this.httpService.patch(`${this.url}/createSubpoena/${id}/${step}`, '', {
                    headers: {
                        Authorization: `${token}`
                    }
                }).
                    pipe(
                        catchError((err): any => {
                            // Log the error details and return an empty or default response
                            if (err) throw new BadRequestException(`Error en servicio core - Actualizando steps de comparendo.`);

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
            console.error('Unexpected error in updateStepsToSubpoena:', error);
            handleDbException(error)
        }
    }

    async certifySubpoena(id, body, token) {
        try {
            return await new Promise((resolve, reject) => {
                this.httpService.patch(`${this.url}/certifySubpoena/${id}`, body, {
                    headers: {
                        Authorization: `${token}`
                    }
                }).
                    pipe(
                        catchError((err): any => {
                            // Log the error details and return an empty or default response
                            if (err) throw new BadRequestException(`Error en servicio core - Certificando comparendo.`);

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
            console.error('Unexpected error in certifySubpoena:', error);
            handleDbException(error)
        }
    }
}