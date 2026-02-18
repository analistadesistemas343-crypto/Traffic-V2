import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminConsultasService {

  private url: any = environment.urlApiComparendos;
  private http = inject(HttpClient);

  constructor() { }

  consultasRunt(body: any): Observable<any> {
    let path = `${this.url}/consultas/runt`;
    return this.http.post<any>(path, body);
  }

  consultasInternas(body: any, limit?:number, offset?:number): Observable<any> {
    let path = `${this.url}/consultas/internas`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.post<any>(path, body);
  }

}
