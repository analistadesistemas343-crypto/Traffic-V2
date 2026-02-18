import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap, mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import * as subpoenaActionByCertify from '../actions/subpoenaByCertify.actions';
import { AdminCoreService } from '../../services/admin-core.service';
import { selectSubpoenaByCertify } from '../selector/subpoenaByCertify.selector';



@Injectable()
export class SubpoenaByCertifyEffects {
    constructor(private actions$: Actions,
            private adminCoreService: AdminCoreService,
            private store: Store,
        ) {}

    loadSubpoenasByCertify$ = createEffect(
        () => this.actions$.pipe(
            ofType(subpoenaActionByCertify.cargarSubpoenaByCertify),
            withLatestFrom(this.store.pipe(select(selectSubpoenaByCertify))),
            mergeMap(
                ([action]) => this.adminCoreService.getAllSubpoenasByCertify(action.limit, action.offset)
                .pipe(
                    map( subpoena => subpoenaActionByCertify.cargarSubpoenaByCertifySuccess({ subpoenaByCertify:subpoena })),
                    catchError( err => of(subpoenaActionByCertify.cargarSubpoenaByCertifyError({ payload: err })) )
                )
            )
        )
    )
    
}