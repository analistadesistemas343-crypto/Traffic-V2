import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanLoad, Route, RouterStateSnapshot, UrlSegment, UrlTree, Router } from '@angular/router';
import { Observable, take, tap } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  private authService = inject( AuthService );
  private router      = inject( Router );

  canLoad(route: Route, segments: UrlSegment[]): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.authService.checkAuthStatus()      
    .pipe(
      tap(resp => {
        if (!resp) {
          this.router.navigateByUrl('/login')
        }
      }),
      take(1)
    )
  }


  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | boolean  {
    return this.authService.checkAuthStatus()      
    .pipe(
      tap(resp => {
        if (!resp) {
          this.router.navigateByUrl('/login')
        }
      })
    )
  }
}
