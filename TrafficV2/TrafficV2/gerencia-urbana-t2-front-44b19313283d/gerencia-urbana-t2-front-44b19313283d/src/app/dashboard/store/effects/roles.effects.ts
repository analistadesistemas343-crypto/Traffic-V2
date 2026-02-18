import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as rolesActions from '../actions/roles.actions';
import { mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import { selectRoles } from '../selector/roles.selector';
import { AdminUserService } from '../../services/admin-user-role.service';


@Injectable()
export class RolesEffects {
    constructor(private actions$: Actions,
            private adminUserService: AdminUserService,
            private store: Store,
        ) {}


    loadRoles$ = createEffect(
        () => this.actions$.pipe(
            ofType(rolesActions.cargarRoles),
            withLatestFrom(this.store.pipe(select(selectRoles))),
            mergeMap(
                ([action]) => this.adminUserService.getAllRoles(action.limit, action.offset)
                .pipe(
                    map( secretaries => rolesActions.cargarRolesSuccess({ secretarias:secretaries })),
                    catchError( err => of(rolesActions.cargarRolesError({ payload: err })) )
                )
            )
        )
    )
    
}