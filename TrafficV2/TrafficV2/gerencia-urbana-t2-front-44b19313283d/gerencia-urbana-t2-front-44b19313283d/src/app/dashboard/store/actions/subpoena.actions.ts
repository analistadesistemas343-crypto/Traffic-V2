import { createAction, props } from '@ngrx/store';

export const cargarSubpoena = createAction(
    '[Subpoena] Cargar Subpoena',
    props<{ limit?:number, offset?:number }>()
);

export const cargarSubpoenaSuccess = createAction(
    '[Subpoena] Cargar Subpoena Success',
    props<{ subpoena: any }>()
);

export const cargarSubpoenaError = createAction(
    '[Subpoena] Cargar Subpoena Error',
    props<{ payload: any }>()
);


export const crearSubpoena = createAction(
    '[Subpoena] Crear Subpoena',
    props<{ values: any }>()
);

export const crearSubpoenaSuccess = createAction(
    '[Subpoena] Crear Subpoena succes',
    props<{ values: any }>()
);

export const crearSubpoenaError = createAction(
    '[Subpoena] Crear Subpoena',
    props<{ payload: any }>()
);

export const retrySubpoena = createAction(
    '[Subpoena] Retry Subpoena',
    props<{ id: number }>()
);

export const retrySubpoenaSuccess = createAction(
    '[Subpoena] Retry Subpoena Success',
    props<{ payload: any }>()
);

export const retrySubpoenaError = createAction(
    '[Subpoena] Retry Subpoena Error',
    props<{ payload: any }>()
);