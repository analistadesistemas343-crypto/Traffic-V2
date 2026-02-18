import { createAction, props } from '@ngrx/store';

export const cargarSubpoenaRejected = createAction(
    '[SubpoenaRejected] Cargar SubpoenaRejected',
    props<{ limit?:number, offset?:number }>()
);

export const cargarSubpoenaRejectedSuccess = createAction(
    '[SubpoenaRejected] Cargar SubpoenaRejected Success',
    props<{ subpoenaRejected: any }>()
);

export const cargarSubpoenaRejectedError = createAction(
    '[SubpoenaRejected] Cargar SubpoenaRejected Error',
    props<{ payload: any }>()
);


export const crearSubpoenaRejected = createAction(
    '[SubpoenaRejected] Crear SubpoenaRejected',
    props<{ values: any }>()
);

export const crearSubpoenaRejectedSuccess = createAction(
    '[SubpoenaRejected] Crear SubpoenaRejected succes',
    props<{ values: any }>()
);

export const crearSubpoenaRejectedError = createAction(
    '[SubpoenaRejected] Crear SubpoenaRejected',
    props<{ payload: any }>()
);
