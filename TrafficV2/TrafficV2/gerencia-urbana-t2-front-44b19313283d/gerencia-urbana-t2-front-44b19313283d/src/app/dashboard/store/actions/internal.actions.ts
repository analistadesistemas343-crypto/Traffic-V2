import { createAction, props } from '@ngrx/store';

// export const cargarConsultasInternas = createAction(
//     '[Internal] Cargar Consultas Internas',
//     props<{ body: any, limit?:number, offset?:number }>()
// );

// export const cargarConsultasInternasSucces = createAction(
//     '[Internal] Cargar Consultas Internas success',
//     props<{ internal: any }>()
// );

// export const cargarConsultasInternasError = createAction(
//     '[Internal] Cargar Consultas Internas Error',
//     props<{ payload: any }>()
// );

export const crearInternal = createAction(
    '[Internal] Crear Internal',
    props<{ body?: any, limit?:number, offset?:number }>()
);

export const crearInternalSuccess = createAction(
    '[Internal] Crear Internal success',
    props<{ internal: any }>()
);

export const crearInternalError = createAction(
    '[Internal] Crear Internal',
    props<{ payload: any }>()
);


export const resetPostBody = createAction('[Internal] Reset Post Body');
