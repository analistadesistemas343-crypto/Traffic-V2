import { Injectable, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { catchError, of as observableOf } from 'rxjs';



// @Injectable()
export class SecretariesServiceApi {

    private url = process.env.API_SECRETARIES;

    constructor(private readonly httpService: HttpService) {
    }

    /**
     * findSecretarie
     */
    public async findSecretarie(id: string, token: string){
        const url = this.url;
        return this.httpService.get(`${ url }/${ id }`, {
            headers: {
                'Authorization': token
            }
        })
    }
        
}