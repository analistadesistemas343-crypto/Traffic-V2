import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap, mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import * as subpoenaActionRejected from '../actions/subpoenaReject.actions';
import { AdminCoreService } from '../../services/admin-core.service';
import { selectSubpoenaRejected } from '../selector/subpoenaReject.selector';



@Injectable()
export class SubpoenaRejectedEffects {
    constructor(private actions$: Actions,
            private adminCoreService: AdminCoreService,
            private store: Store,
        ) {}

    loadSubpoenasRejected$ = createEffect(
        () => this.actions$.pipe(
            ofType(subpoenaActionRejected.cargarSubpoenaRejected),
            withLatestFrom(this.store.pipe(select(selectSubpoenaRejected))),
            mergeMap(
                ([action]) => this.adminCoreService.getAllRejectedSubpoenas(action.limit, action.offset)
                .pipe(
                    map( subpoena => subpoenaActionRejected.cargarSubpoenaRejectedSuccess({ subpoenaRejected:subpoena })),
                    catchError( err => of(subpoenaActionRejected.cargarSubpoenaRejectedError({ payload: err })) )
                )
            )
        )
    )
    
}