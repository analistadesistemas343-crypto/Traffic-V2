import { createAction, props } from '@ngrx/store';

export const cargarUsuarios = createAction(
    '[Usuarios] Cargar Usuarios',
    props<{ limit?:number, offset?:number }>()
);

export const cargarUsuariosSuccess = createAction(
    '[Usuarios] Cargar Usuarios Success',
    props<{ secretarias: any }>()
);

export const cargarUsuariosError = createAction(
    '[Usuarios] Cargar Usuarios Error',
    props<{ payload: any }>()
);


export const crearUsuarios = createAction(
    '[Usuarios] Crear Usuarios',
    props<{ values: any }>()
);

export const crearUsuariosSuccess = createAction(
    '[Usuarios] Crear Usuarios succes',
    props<{ values: any }>()
);

export const crearUsuariosError = createAction(
    '[Usuarios] Crear Usuarios',
    props<{ payload: any }>()
);
