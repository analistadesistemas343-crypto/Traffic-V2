import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as secretariesActions from '../actions/secretaries.actions';
import { selectSecretaries } from '../selector/secretaries.selector';
import { tap, mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import { AdminParameterService } from '../../services/admin-parameter.service';


@Injectable()
export class SecretariesEffects {
    constructor(private actions$: Actions,
            private adminParameterService: AdminParameterService,
            private store: Store,
        ) {}


    loadSecretaries$ = createEffect(
        () => this.actions$.pipe(
            ofType(secretariesActions.cargarSecretarias),
            withLatestFrom(this.store.pipe(select(selectSecretaries))),
            mergeMap(
                ([action]) => this.adminParameterService.getAllSecretaries(action.limit, action.offset)
                .pipe(
                    map( secretaries => secretariesActions.cargarSecretariasSuccess({ secretarias:secretaries })),
                    catchError( err => of(secretariesActions.cargarSecretariasError({ payload: err })) )
                )
            )
        )
    )
    
}