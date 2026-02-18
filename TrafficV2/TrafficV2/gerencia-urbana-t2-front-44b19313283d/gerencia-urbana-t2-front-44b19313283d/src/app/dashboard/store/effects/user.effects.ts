import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as usersActions from '../actions/user.actions';
import { mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import { selectUsers } from '../selector/user.selector';
import { UserService } from '../../services/admin-user-users.service';


@Injectable()
export class UserEffects {
    constructor(private actions$: Actions,
            private userService: UserService,
            private store: Store,
        ) {}


    loadUsers$ = createEffect(
        () => this.actions$.pipe(
            ofType(usersActions.cargarUsuarios),
            withLatestFrom(this.store.pipe(select(selectUsers))),
            mergeMap(
                ([action]) => this.userService.getAllUsers(action.limit, action.offset)
                .pipe(
                    map( usuarios => usersActions.cargarUsuariosSuccess({ secretarias:usuarios })),
                    catchError( err => of(usersActions.cargarUsuariosError({ payload: err })) )
                )
            )
        )
    )
    
}