import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanLoad, Route, RouterStateSnapshot, UrlSegment, UrlTree, Router, ActivatedRoute } from '@angular/router';
import { Observable, take, tap } from 'rxjs';
import { AuthService } from '../services/auth.service';
import * as cryptoJS from 'crypto-js';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ResetPasswordGuard implements CanActivate {
  
  private authService = inject( AuthService );
  private router      = inject( Router );
  id;

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | boolean  {
    this.id = route.params['u'].split(':')[1];
    const decrypted = cryptoJS.AES.decrypt(this.id, environment.cripKey);
    const decrypId = decrypted.toString(cryptoJS.enc.Utf8);

    return this.authService.validUrl(decrypId)      
    .pipe(
      tap(resp => {
        if (!resp.success) {
          this.router.navigateByUrl('/login')
        }
      })
    )
  }
}
