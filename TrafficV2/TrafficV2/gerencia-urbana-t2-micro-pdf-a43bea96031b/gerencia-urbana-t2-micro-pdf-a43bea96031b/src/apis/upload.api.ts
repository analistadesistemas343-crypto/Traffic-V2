import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import fetch from 'node-fetch';
const FormData = require('form-data');
import { catchError, of as observableOf } from 'rxjs';
import * as fs from 'fs';
import { handleDbException } from '../helpers/funtions';



// @Injectable()
export class UploadServiceApi {
    private readonly logger = new Logger('UploadService');

    private url = process.env.API_UPLOAD;
    private folderS3 = 'comparendos';

    constructor(private readonly httpService: HttpService) {
    }

    /**
     * findSecretarie
     */
    public async uploadFileService(file: any, id_comparendo: string, code_infractions: string, token: string, id_supoena: any) {

        const data2 = {
            file,
            metadata: JSON.stringify({
                "id_folder": id_supoena, 
                "id_number": id_comparendo,
                "type": code_infractions,
                "folder": this.folderS3,
                "option": 'public'
            })
        }

        const url = this.url;
        return new Promise<any>((resolve) => {
            this.httpService.post(`${url}/upload/pdf`, data2, {
                headers: {
                    'Authorization': token
                }
            }).
                pipe(
                    catchError((err): any => {
                        this.logger.error(`Error in upload file error - ${err}`);
                        handleDbException(err);
                        // throw new Error(err);
                        
                    })
                )
                .subscribe((res: any) => {
                    resolve(res.data);
                })
        })

    }

    public async getFileByName(mimetype: string, filename:string ,token: string) {

        const data2 = {
            mimetype,
            filename,
            option: 'private'
        }

        const url = this.url;
        return new Promise<any>((resolve) => {
            this.httpService.post(`${url}/upload/byname/file`, data2, {
                headers: {
                    'Authorization': `Bearer ${token}`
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
        })

    }

}