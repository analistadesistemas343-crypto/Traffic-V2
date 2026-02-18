import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store, select } from '@ngrx/store';
import * as reportSubpoenaActions from '../actions/reports.actions';
import { tap, mergeMap, map, catchError, withLatestFrom, takeLast } from 'rxjs/operators';
import { of } from 'rxjs';
import { AdminReportsService } from '../../services/admin-reports.service';
import { selectReportSubpoena } from '../selector/reports.selectos';




@Injectable()
export class ReportsSubpoenaEffects {

    constructor(
        private actions$: Actions,
        private store: Store,
        private adminReportsService: AdminReportsService
    ) {}

    createReportSubpoenas$ = createEffect(
        () => this.actions$.pipe(
            ofType(reportSubpoenaActions.crearReportsSubpoenas),
            withLatestFrom(this.store.pipe(select(selectReportSubpoena))),
            mergeMap(
                ([action]) => 
                this.adminReportsService.reportSubpoenas(action.body, action.limit, action.offset)
                .pipe(
                    map(value => reportSubpoenaActions.crearReportsSubpoenasSuccess({ reportSubpoena: value })
                    ),
                    catchError(err => of(reportSubpoenaActions.crearReportsSubpoenasError({
                        payload: err
                    })))
                )
            )
        )
    )
}