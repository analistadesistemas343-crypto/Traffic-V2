import { createAction, props } from '@ngrx/store';

export const cargarRoles = createAction(
    '[Roles] Cargar Roles',
    props<{ limit?:number, offset?:number }>()
);

export const cargarRolesSuccess = createAction(
    '[Roles] Cargar Roles Success',
    props<{ secretarias: any }>()
);

export const cargarRolesError = createAction(
    '[Roles] Cargar Roles Error',
    props<{ payload: any }>()
);


export const crearRoles = createAction(
    '[Roles] Crear Roles',
    props<{ values: any }>()
);

export const crearRolesSuccess = createAction(
    '[Roles] Crear Roles succes',
    props<{ values: any }>()
);

export const crearRolesError = createAction(
    '[Roles] Crear Roles',
    props<{ payload: any }>()
);
