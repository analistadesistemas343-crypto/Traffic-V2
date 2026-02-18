import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import * as subpoenaAction from '../actions/subpoena.actions';
import { AdminCoreService } from '../../services/admin-core.service';
import { selectSubpoena } from '../selector/subpoena.selector';



@Injectable()
export class SubpoenaEffects {
    constructor(private actions$: Actions,
            private adminCoreService: AdminCoreService,
            private store: Store,
        ) {}

    loadSubpoenas$ = createEffect(
        () => this.actions$.pipe(
            ofType(subpoenaAction.cargarSubpoena),
            withLatestFrom(this.store.pipe(select(selectSubpoena))),
            mergeMap(
                ([action]) => this.adminCoreService.getAllSubpoenas(action.limit, action.offset)
                .pipe(
                    map( subpoena => subpoenaAction.cargarSubpoenaSuccess({ subpoena:subpoena })),
                    catchError( err => of(subpoenaAction.cargarSubpoenaError({ payload: err })) )
                )
            )
        )
    )

    retrySubpoena$ = createEffect(
        () => this.actions$.pipe(
            ofType(subpoenaAction.retrySubpoena),
            mergeMap(
                (action) => this.adminCoreService.retrySubpoena(action.id)
                .pipe(
                    map( response => subpoenaAction.retrySubpoenaSuccess({ payload: response })),
                    catchError( err => of(subpoenaAction.retrySubpoenaError({ payload: err })) )
                )
            )
        )
    )
}