import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap, mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import * as internalAction from '../actions/internal.actions';
import { selectInteral } from '../selector/internal.selector';
import { AdminConsultasService } from '../../services/admin-consultas.service';



@Injectable()
export class InternalEffects {
    constructor(private actions$: Actions,
            private adminConsultasService: AdminConsultasService,
            private store: Store,
        ) {}

    loadInterConsulta$ = createEffect(
        () => this.actions$.pipe(
            ofType(internalAction.crearInternal),
            withLatestFrom(this.store.pipe(select(selectInteral))),
            mergeMap(
                ([action]) => this.adminConsultasService.consultasInternas(action.body, action.limit, action.offset)
                .pipe(
                    map( consume => internalAction.crearInternalSuccess({ internal: consume })),
                    catchError( err => of(internalAction.crearInternalError({ payload: err })) )
                )
            )

        )
    )
    
}