import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class AdminReportsService {
  private url: any = environment.urlApiReports;
  private http = inject(HttpClient);

  constructor() { }

  reportSubpoenas(body: any, limit?:number, offset?:number): Observable<any> {
    let path = `${this.url}/reportSubpoena`;

    if ( !limit && !offset ) {
      path += `?limit=${ 0 }&offset=${ 0 }`;
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.post<any>(path, body);
  }

  getReportCsv(body: any, limit?:number, offset?:number): Observable<any> {
    let path = `${this.url}/reportSubpoena/generate/excel`;

    if ( !limit && !offset ) {
      path += `?limit=${ 0 }&offset=${ 0 }`;
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.post<any>(path, body, {
      responseType: 'blob' as 'json'
    });
  }


  reportSubpoenasChart(body: any, limit?:number, offset?:number): Observable<any> {
    let path = `${this.url}/reportSubpoena/chart`;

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
