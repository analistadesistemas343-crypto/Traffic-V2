import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { catchError, of as observableOf } from 'rxjs';
import { handleDbException } from '../helpers/funtions';


export class PdfApi {
    private readonly logger = new Logger('PdfApi');

    private url = process.env.API_PDF;


    constructor(private readonly httpService: HttpService) {
    }

    /**
     * generarTokenRunt
     */
    public async editPdtSubpoena(body,token) {
        console.log("🚀 ~ PdfApi ~ editPdtSubpoena ~ token:", token)
        console.log("🚀 ~ PdfApi ~ editPdtSubpoena ~ body:", body)
        console.log("🚀 ~ generatePdf =====>:", `${this.url}/generatePdf`)

        try {
            return await new Promise<any>((resolve) => {
                this.httpService.patch(`${this.url}/generatePdf`,body ,{
                    headers: {
                        Authorization: token
                    }
                }).
                    pipe(
                        catchError((err): any => {
                            console.log("🚀 ~ PdfApi ~ catchError ~ err:", err)
                            this.logger.error(`Error in upload file error - ${err.response.data.message}`);
                            handleDbException(err);
                        })
                    )
                    .subscribe((res: any) => {
                        resolve(res.data);
                    })
            });
        } catch (error) {
            console.log("🚀 ~ PdfApi ~ editPdtSubpoena ~ error:", error)
            this.logger.error('Error en la creacion del pdf' + error);
            handleDbException(error)
        }
    }

    public async sendToCertifyPdtSubpoena(body,token) {
        try {
            return await new Promise<any>((resolve) => {
                this.httpService.patch(`${this.url}/generatePdf/certificates`,body ,{
                    headers: {
                        Authorization: token
                    }
                }).
                    pipe(
                        catchError((err): any => {
                            this.logger.error(`Error in upload file error - ${err.response.data.message}`);
                            handleDbException(err);
                        })
                    )
                    .subscribe((res: any) => {
                        resolve(res.data);
                    })
            });
        } catch (error) {
            this.logger.error('Error en la creacion del pdf' + error);
            handleDbException(error)
        }
    }

    public async sendToCreateSubpoena(body,token) {
        try {
            return await new Promise<any>((resolve) => {
                this.httpService.patch(`${this.url}/generatePdf/certificates`,body ,{
                    headers: {
                        Authorization: token
                    }
                }).
                    pipe(
                        catchError((err): any => {
                            this.logger.error(`Error in upload file error - ${err.response.data.message}`);
                            handleDbException(err);
                        })
                    )
                    .subscribe((res: any) => {
                        resolve(res.data);
                    })
            });
        } catch (error) {
            this.logger.error('Error en la creacion del pdf' + error);
            handleDbException(error)
        }
    }
}