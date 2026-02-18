import { createAction, props } from '@ngrx/store';

export const cargarCameras = createAction(
    '[Cameras] Cargar Cameras',
    props<{ limit?:number, offset?:number }>()
);

export const cargarCamerasSuccess = createAction(
    '[Cameras] Cargar Cameras Success',
    props<{ cameras: any }>()
);

export const cargarCamerasError = createAction(
    '[Cameras] Cargar Cameras Error',
    props<{ payload: any }>()
);


export const crearCameras = createAction(
    '[Cameras] Crear Cameras',
    props<{ values: any }>()
);

export const crearCamerasSuccess = createAction(
    '[Cameras] Crear Cameras succes',
    props<{ values: any }>()
);

export const crearCamerasError = createAction(
    '[Cameras] Crear Cameras',
    props<{ payload: any }>()
);
