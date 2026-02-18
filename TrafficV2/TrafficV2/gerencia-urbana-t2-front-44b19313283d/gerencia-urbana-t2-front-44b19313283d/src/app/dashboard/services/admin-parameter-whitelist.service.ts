import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IWhiteList } from '../interfaces/whiteList.interface';

@Injectable({
  providedIn: 'root'
})
export class AdminParameterWhitelistService {
  private url: any = environment.urlApiComparendos;


  constructor(private readonly http: HttpClient) { }

  getAllWhiteLists(limit?:number, offset?:number): Observable<IWhiteList> {
    let path = `${this.url}/whitelist`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<IWhiteList>(path);
  }

  createWhiteList(body: any) {
    return this.http.post(`${this.url}/whitelist`, body)
  }

  updateWhiteList(id: number, body: any) {
    return this.http.patch(`${ this.url }/whitelist/${ id }`, body);
  }

}
