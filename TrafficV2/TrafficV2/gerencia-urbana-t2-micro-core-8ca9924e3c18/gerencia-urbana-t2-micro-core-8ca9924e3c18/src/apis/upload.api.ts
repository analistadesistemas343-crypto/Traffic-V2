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

    private readonly url = process.env.API_UPLOAD;
    private readonly folderS3 = 'comparendos';
    public optionUploadS3: string = 'private';

    constructor(private readonly httpService: HttpService) {
    }

    /**
     * findSecretarie
     */
    public async uploadFileService(file: any, id_comparendo: string, code_infractions: string, token: string) {

        const data2 = {
            file,
            metadata: JSON.stringify({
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
                    })
                )
                .subscribe((res: any) => {
                    resolve(res.data);
                })
        })
    }

    /**
     * getImages
     */
    public getImages(params: any, token: any) {
        const url = this.url;
        const data2 = {
            "mimetype": params.file_type,
            "filename": params.folderS3,
            "option": this.optionUploadS3
        }
        // this.logger.log('reponse ==>', data2)
        return new Promise<any>((resolve) => {
            this.httpService.post(`${url}/upload/byname/file`, data2, {
                headers: {
                    
                    'Authorization': token
                },
                timeout: 100000,
                maxRedirects: 10,
                
            }).
                pipe(
                    catchError((err): any => {
                        // console.log("🚀 ~ file: upload.api.ts:75 ~ UploadServiceApi ~ catchError ~ err:", err)
                        this.logger.error(`Error in upload file error - ${err}`);
                        handleDbException(err);
                    })
                ).
                subscribe((res: any) => {
                    // console.log("🚀 ~ file: upload.api.ts:81 ~ UploadServiceApi ~ .subscribe ~ res:", res)
                    resolve(res.data);
                })
        })
    }

}