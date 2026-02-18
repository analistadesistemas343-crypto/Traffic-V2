import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as whiteListActions from '../actions/whitelist.actions';
import { mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import { AdminParameterWhitelistService } from '../../services/admin-parameter-whitelist.service';
import { selectWhiteList } from '../selector/whitelist.selector';


@Injectable()
export class WhiteListsEffects {
    constructor(private actions$: Actions,
            private adminParameterWhitelistService: AdminParameterWhitelistService,
            private store: Store,
        ) {}


    loadWhiteLists$ = createEffect(
        () => this.actions$.pipe(
            ofType(whiteListActions.cargarWhiteLists),
            withLatestFrom(this.store.pipe(select(selectWhiteList))),
            mergeMap(
                ([action]) => this.adminParameterWhitelistService.getAllWhiteLists(action.limit, action.offset)
                .pipe(
                    map( vehicle => whiteListActions.cargarWhiteListsSuccess({ whiteLists:vehicle })),
                    catchError( err => of(whiteListActions.cargarWhiteListsError({ payload: err })) )
                )
            )
        )
    )
    
}