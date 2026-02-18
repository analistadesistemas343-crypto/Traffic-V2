import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap, mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import * as movilizaAction from '../actions/moviliza.actions';
import { AdminCoreService } from '../../services/admin-core.service';
import { selectMoviliza } from '../selector/moviliza.selector';


@Injectable()
export class MovilizaEffects {
    constructor(private actions$: Actions,
            private adminCoreService: AdminCoreService,
            private store: Store,
        ) {}

    loadMoviliza$ = createEffect(
        () => this.actions$.pipe(
            ofType(movilizaAction.cargarMoviliza),
            withLatestFrom(this.store.pipe(select(selectMoviliza))),
            mergeMap(
                ([action]) => this.adminCoreService.getAllMoviliza(action.limit, action.offset)
                .pipe(
                    map( subpoena => movilizaAction.cargarMovilizaSuccess({ moviliza:subpoena })),
                    catchError( err => of(movilizaAction.cargarMovilizaError({ payload: err })) )
                )
            )
        )
    )
    
}