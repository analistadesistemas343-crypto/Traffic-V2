import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { AdminParameterInfractionsService } from '../../services/admin-parameter-infractions.service';
import * as infractionsActions from '../actions/infractions.actions';
import { tap, mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { selectInfractions } from '../selector/infractions.selector';
import { Store, select } from '@ngrx/store';



@Injectable()
export class InfractionsEffects {
    constructor(private actions$: Actions,
                private adminParameterInfractionsService: AdminParameterInfractionsService,
                private store: Store,
                ) {

    }

    loadInfractions$ = createEffect(
        () => this.actions$.pipe(
            ofType(infractionsActions.cargarInfracciones),
            withLatestFrom(this.store.pipe(select(selectInfractions))),
            mergeMap(
                ([action]) => this.adminParameterInfractionsService.getAllInfractions(action.limit, action.offset)
                .pipe(
                    map( infractions => infractionsActions.cargarInfraccionesSuccess({ infracciones:infractions })),
                    catchError( err => of(infractionsActions.cargarInfraccionesError({ payload: err })) )
                )
            )
        )
    )


    crearInfracciones$ = createEffect(
        () => this.actions$.pipe(
            ofType(infractionsActions.crearInfracciones),
            mergeMap(
                (action) => this.adminParameterInfractionsService.createInfractions(action.values)
                .pipe(
                    map( infractions => infractionsActions.crearInfraccionesSuccess({ values: infractions })),
                    catchError( err => of(infractionsActions.crearInfraccionesError({ payload: err })) )
                )
            )
        )
    )
}