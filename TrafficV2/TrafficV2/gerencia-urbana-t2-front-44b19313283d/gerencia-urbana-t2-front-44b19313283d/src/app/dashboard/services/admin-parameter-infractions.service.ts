import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IInfraction } from '../interfaces/infractions.interface';

@Injectable({
  providedIn: 'root'
})
export class AdminParameterInfractionsService {
  private url: any = environment.urlApiComparendos;

  constructor(private readonly http: HttpClient) { }

  getAllInfractions(limit?:number, offset?:number): Observable<IInfraction> {
    let path = `${this.url}/infracciones`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<IInfraction>(path);
  }

  createInfractions(body: any) {
    return this.http.post(`${this.url}/infracciones`, body)
  }

  updateInfractions(id: number, body: any) {
    return this.http.patch(`${ this.url }/infracciones/${ id }`, body);
  }

  getInfractionsUserForm() {
    let path = `${this.url}/infracciones/user_form/data`;
    return this.http.get(path);
  }
}