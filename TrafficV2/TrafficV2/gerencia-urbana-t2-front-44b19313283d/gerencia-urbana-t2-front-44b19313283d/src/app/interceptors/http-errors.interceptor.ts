import { Injectable, inject } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
  HttpResponse
} from '@angular/common/http';
import { Observable, EMPTY, throwError, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
// import { HttpErrorResponse } from '@angular/common/http';
import { FuntionsHelpers } from '../dashboard/helpers/funtions';
import { LiveAnnouncer } from '@angular/cdk/a11y';

@Injectable()
export class HttpErrorsInterceptor implements HttpInterceptor {
  public functionsServices: any;
  private readonly _liveAnnouncer  = inject(LiveAnnouncer);

  constructor() {
    this.functionsServices = new FuntionsHelpers(this._liveAnnouncer);
    
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (!error?.url?.includes('auth/login')) {
          this.functionsServices.showNotification('top', 'right', 4, error.error.message || 'Por favor comuníquese con el administrador');
          return throwError(() => new Error(error.error.message || 'Por favor comuníquese con el administrador'));
        }
      })
    );
  }
}
