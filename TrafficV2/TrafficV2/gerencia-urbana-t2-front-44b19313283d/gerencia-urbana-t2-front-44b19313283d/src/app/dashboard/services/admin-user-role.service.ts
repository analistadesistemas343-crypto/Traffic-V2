import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { IRole, IResponseRole } from '../interfaces/role.interface';
import { Observable, BehaviorSubject } from 'rxjs';
import { TreeviewItem } from 'ngx-treeview';




export interface IActionsRole {
  text:     string;
  value:    number;
  children: Child[];
}

export interface Child {
  text:    string;
  value:   number;
  checked: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AdminUserService {

  private url: any = environment.urlApi;
  // private _allRoles: BehaviorSubject<IResponseRole>;

  public data = {
    statusCode: "success",
    data: [],
    headers: [
        "id",
        "Nombre",
        "Estatus",
        "Acciones"
    ]
  }

  constructor(private http: HttpClient) {
      // this._allRoles = new BehaviorSubject<IResponseRole>(this.data);
  }

  createRol(body: IRole) {
    return this.http.post(`${this.url}/role`, body)
  }

  getAllRoles(limit?:number, offset?:number): Observable<IResponseRole> {
    let path = `${this.url}/role`;

    if ( !limit && !offset ) {
      path
    } else if ( !limit ) {
      path += `?offset=${offset}`;
    } else if ( !offset ) { 
      path += `?limit=${limit}`;
    } else {
      path += `?limit=${ limit }&offset=${ offset }`;
    }

    return this.http.get<IResponseRole>(path);
  }

  editRol(id: number, body: IRole) {
    return this.http.patch(`${this.url}/role/${id}`, body);
  }

  getAllRolesFromUserForm() {
    let path = `${this.url}/role/user_form`;
    return this.http.get(path);
  }


  // get all categoy 

  getAllCategoryWithActions(){
    let path = `${this.url}/categories`;
    return this.http.get(path)
  }

}
