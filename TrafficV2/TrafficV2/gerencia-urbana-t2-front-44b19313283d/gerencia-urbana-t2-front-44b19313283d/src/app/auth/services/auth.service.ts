import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, of, throwError, tap } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { AppState } from '../../app.reducer';
import * as authActions from '../../store/actions';
import { User } from '../interfaces/Iuser.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private url: any = environment.urlApiAuth;
  private http = inject( HttpClient );
  private store = inject( Store<AppState> );


  constructor() {
    // this.checkAuthStatus().subscribe();
  }

  private setAuthentication( token:string, rest: User ): boolean {
    const user = {
      ...rest
    }
    this.store.dispatch(authActions.setUser({user}))
    localStorage.setItem('token', token);
    return true;
  }

  login( email: string, password: string ): Observable<any> {
    const url  = `${ this.url }/auth/login`;
    const body = { email, password };

    return this.http.post( url, body )
    .pipe(
      map( ({ token, ...rest }: any) => this.setAuthentication( token, rest )),
      catchError( err => throwError( () => err ))
    );
  }

  checkAuthStatus():Observable<boolean> {  

    const url   = `${ this.url }/auth/check-auth-status`;
    const token = localStorage.getItem('token');

    if ( !token ) {
      this.logout();
      return of(false);
    }

    const headers = new HttpHeaders()
      .set('Authorization', `Bearer ${ token }`);


    return this.http.get(url, { headers })
      .pipe(
        tap( (resp: any) => {
          if (resp) {
            localStorage.setItem('token', resp.token )
            return true
          }
        }),
        catchError( error => of(false) )
      );


  }

  logout() {
    localStorage.clear();
  }

  findEmail( body: { email: string }) {
    const url  = `${ this.url }/recover-password`;
    return this.http.post(url, body);
  }

  resetPasswordUser(id: string, body: {password: string}) {
    const url  = `${ this.url }/recover-password`;
    return this.http.patch(`${url}/${id}`, body)
  }

  validUrl(id) {
    const url  = `${ this.url }/recover-password/${id}`;
    return this.http.get(url)
    .pipe( 
      tap( (res: any) => {
        if (!res.success) {
          return false;
        } else {
          return true;
        }
      })
    );
  } 
}
