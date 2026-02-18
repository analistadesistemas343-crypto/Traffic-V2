import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap, mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import { AdminComparendosRangesService } from '../../services/admin-comparendos-ranges.service';
import * as rangeAction from '../actions/ranges.actions';
import { selectRange } from '../selector/ranges.selector';



@Injectable()
export class RangeEffects {
    constructor(private actions$: Actions,
            private adminComparendosRangesService: AdminComparendosRangesService,
            private store: Store,
        ) {}

    loadRanges$ = createEffect(
        () => this.actions$.pipe(
            ofType(rangeAction.cargarRanges),
            withLatestFrom(this.store.pipe(select(selectRange))),
            mergeMap(
                ([action]) => this.adminComparendosRangesService.getAllRanges(action.limit, action.offset)
                .pipe(
                    map( range => rangeAction.cargarRangesSuccess({ ranges:range })),
                    catchError( err => of(rangeAction.cargarRangesError({ payload: err })) )
                )
            )
        )
    )
    
}