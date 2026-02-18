import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { IRole, IResponseRole } from '../interfaces/role.interface';
import { Observable, BehaviorSubject } from 'rxjs';
import { TreeviewItem } from 'ngx-treeview';
import { IResponseUser, IUserCreate } from '../interfaces/user.interface';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private url: any = environment.urlApi;

  constructor(private http: HttpClient) {
  }

  createUser(body: IUserCreate) {
    return this.http.post(`${this.url}/users`, body)
  }

  getAllUsers(limit?:number, offset?:number): Observable<IResponseUser> {
    let path = `${this.url}/users`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }
    return this.http.get<IResponseUser>(path);
  }

  findParamaters(id: string, parameter: string) {
    return this.http.get(`${this.url}/users/find_parameter/${ id }/parameter/${ parameter }`);
  }

  createUrlsUsers(id, body) {
    let path = `${this.url}/users/insert_urls/${ id }`;
    return this.http.post( path, body );
  }

  editUser(id: number, body: IRole) {
    return this.http.patch(`${this.url}/users/${id}`, body);
  }

}
