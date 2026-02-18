import { createAction, props } from '@ngrx/store';

export const cargarSecretarias = createAction(
    '[Secretarias] Cargar Secretarias',
    props<{ limit?:number, offset?:number }>()
);

export const cargarSecretariasSuccess = createAction(
    '[Secretarias] Cargar Secretarias Success',
    props<{ secretarias: any }>()
);

export const cargarSecretariasError = createAction(
    '[Secretarias] Cargar Secretarias Error',
    props<{ payload: any }>()
);


export const crearSecretarias = createAction(
    '[Secretarias] Crear Secretarias',
    props<{ values: any }>()
);

export const crearSecretariasSuccess = createAction(
    '[Secretarias] Crear Secretarias succes',
    props<{ values: any }>()
);

export const crearSecretariasError = createAction(
    '[Secretarias] Crear Secretarias',
    props<{ payload: any }>()
);
