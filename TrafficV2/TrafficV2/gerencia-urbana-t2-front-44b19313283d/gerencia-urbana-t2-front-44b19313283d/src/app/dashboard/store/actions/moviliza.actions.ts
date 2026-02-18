import { createAction, props } from '@ngrx/store';

export const cargarMoviliza = createAction(
    '[Moviliza] Cargar Moviliza',
    props<{ limit?:number, offset?:number }>()
);

export const cargarMovilizaSuccess = createAction(
    '[Moviliza] Cargar Moviliza Success',
    props<{ moviliza: any }>()
);

export const cargarMovilizaError = createAction(
    '[Moviliza] Cargar Moviliza Error',
    props<{ payload: any }>()
);


export const crearMoviliza = createAction(
    '[Moviliza] Crear Moviliza',
    props<{ values: any }>()
);

export const crearMovilizaSuccess = createAction(
    '[Moviliza] Crear Moviliza success',
    props<{ values: any }>()
);

export const crearMovilizaError = createAction(
    '[Moviliza] Crear Moviliza',
    props<{ payload: any }>()
);
