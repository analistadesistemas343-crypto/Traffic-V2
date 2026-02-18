import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap, mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import * as subpoenaActionCertificate from '../actions/certificate.actions';
import { AdminCoreService } from '../../services/admin-core.service';
import { selectSubpoenaCertificate } from '../selector/certificate.selector';



@Injectable()
export class SubpoenaCertificateEffects {
    constructor(private actions$: Actions,
            private adminCoreService: AdminCoreService,
            private store: Store,
        ) {}

    loadSubpoenasCertificate$ = createEffect(
        () => this.actions$.pipe(
            ofType(subpoenaActionCertificate.cargarSubpoenaCertificate),
            withLatestFrom(this.store.pipe(select(selectSubpoenaCertificate))),
            mergeMap(
                ([action]) => this.adminCoreService.getAllCertifiedSubpoenas(action.limit, action.offset)
                .pipe(
                    map( subpoena => subpoenaActionCertificate.cargarSubpoenaCertificateSuccess({ subpoenaCertificate:subpoena })),
                    catchError( err => of(subpoenaActionCertificate.cargarSubpoenaCertificateError({ payload: err })) )
                )
            )
        )
    )
    
}
