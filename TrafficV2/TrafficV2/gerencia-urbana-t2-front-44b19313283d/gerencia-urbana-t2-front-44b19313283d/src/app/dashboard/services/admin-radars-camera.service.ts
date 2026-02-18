import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ICameras } from '../interfaces/ICamera.interfaces';

@Injectable({
  providedIn: 'root'
})
export class AdminRadarsCameraService {
  private url: any = environment.urlApiComparendos;
  private http = inject(HttpClient);

  constructor() { }

  getAllCameras(limit?:number, offset?:number): Observable<ICameras> {
    let path = `${this.url}/cameras`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<ICameras>(path);
  }

  createCameras(body: any) {
    return this.http.post(`${this.url}/cameras`, body)
  }

  updateCameras(id: number, body: any) {
    return this.http.patch(`${ this.url }/cameras/${ id }`, body);
  }

  getCamerasUserForm() {
    let path = `${this.url}/cameras/user_form/data`;
    return this.http.get(path);
  }
}
