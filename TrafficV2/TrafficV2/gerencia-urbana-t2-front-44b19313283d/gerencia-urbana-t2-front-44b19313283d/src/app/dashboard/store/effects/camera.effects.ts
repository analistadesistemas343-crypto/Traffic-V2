import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as camerasAction from '../actions/camera.actions';
import { selectCameras } from '../selector/camera.selector';
import { tap, mergeMap, map, catchError, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Store, select } from '@ngrx/store';
import { AdminParameterService } from '../../services/admin-parameter.service';
import { AdminRadarsCameraService } from '../../services/admin-radars-camera.service';


@Injectable()
export class CameraEffects {
    constructor(private actions$: Actions,
            private adminRadarsCameraService: AdminRadarsCameraService,
            private store: Store,
        ) {}

    loadCameras$ = createEffect(
        () => this.actions$.pipe(
            ofType(camerasAction.cargarCameras),
            withLatestFrom(this.store.pipe(select(selectCameras))),
            mergeMap(
                ([action]) => this.adminRadarsCameraService.getAllCameras(action.limit, action.offset)
                .pipe(
                    map( camearas => camerasAction.cargarCamerasSuccess({ cameras:camearas })),
                    catchError( err => of(camerasAction.cargarCamerasError({ payload: err })) )
                )
            )
        )
    )
    
}