import { Logger, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { handleDbException } from '../helpers/funtions';
import { catchError, throwError } from 'rxjs';



export class CoreApi {
    private readonly logger = new Logger('CoreApi');

    private url = process.env.API_CORE;

    constructor(private readonly httpService: HttpService) {
    }

    async updateStatus(id, body, token) {
        try {
            return await new Promise((resolve, reject) => {
                this.httpService.patch(`${this.url}/certifySubpoena/update/${id}/status`, body, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }).
                    pipe(
                        catchError((err): any => {
                            // Log the error details and return an empty or default response
                            if (err) throw new BadRequestException(`Error en servicio core - actualizando estatus comparendo.`);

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
            console.error('Unexpected error in updateStatus:', error);
            handleDbException(error)
        }
    }
}