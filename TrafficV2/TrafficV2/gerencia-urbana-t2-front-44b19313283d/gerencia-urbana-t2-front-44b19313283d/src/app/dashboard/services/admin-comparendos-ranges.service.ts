import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IRanges } from '../interfaces/IRanges';

@Injectable({
  providedIn: 'root'
})
export class AdminComparendosRangesService {
  private url: any = environment.urlApiComparendos;
  private http = inject(HttpClient);

  constructor() { }

  getAllRanges(limit?:number, offset?:number): Observable<IRanges> {
    let path = `${this.url}/rango`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<IRanges>(path);
  }

  createRanges(body: any) {
    return this.http.post(`${this.url}/rango`, body)
  }

  updateRanges(id: number, body: any) {
    return this.http.patch(`${ this.url }/rango/${ id }`, body);
  }

  updateRangesById(id, body) {
    return this.http.patch(`${ this.url }/rango/${ id }/update_range`, body)
  }

  updateStatusRangesById(id, body) {
    return this.http.patch(`${ this.url }/rango/${ id }/status`, body)
  }
}
