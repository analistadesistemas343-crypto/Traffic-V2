import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { catchError, of as observableOf, throwError } from 'rxjs';
import { handleDbException } from '../helpers/funtions';


export class PdfApi {
    private readonly logger = new Logger('PdfApi');

    private readonly url = process.env.API_PDF;


    constructor(private readonly httpService: HttpService) {
    }

    /**
     * generarTokenRunt
     */
    public async createPdfSubpoena(body,tokenRep) {
        // Eliminar campos que no son parte del DTO CreateGeneratePdfDto
        const { token, urlS3, numberPlate, date, hour_minute, cameraId, infractionId, files, ...rest } = body;
        const newBody = {
            ...rest
        }
        try {
            return await new Promise<any>((resolve, reject) => {
                this.httpService.post(`${this.url}/generatePdf`,newBody ,{
                    headers: {
                        Authorization: `${tokenRep}`
                    }
                }).
                pipe(
                    catchError((err): any => {
                        // Log the error details and return an empty or default response
                        if (err) throw new BadRequestException(`Error en servicio pdf - Error en la creacion del pdf.`);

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
            console.error('Unexpected error in PDFService:', error);
            handleDbException(error)
        }
    }
}