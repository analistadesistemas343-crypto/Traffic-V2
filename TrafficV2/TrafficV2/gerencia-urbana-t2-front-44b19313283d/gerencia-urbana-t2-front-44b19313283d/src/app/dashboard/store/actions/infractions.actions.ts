import { createAction, props } from '@ngrx/store';



export const cargarInfracciones = createAction(
    '[Infracciones] Cargar Infracciones',
    props<{ limit?:number, offset?:number }>()
);

export const cargarInfraccionesSuccess = createAction(
    '[Infracciones] Cargar Infracciones Success',
    props<{ infracciones: any }>()
);

export const cargarInfraccionesError = createAction(
    '[Infracciones] Cargar Infracciones Error',
    props<{ payload: any }>()
);


export const crearInfracciones = createAction(
    '[Infracciones] Crear Infracciones',
    props<{ values: any }>()
);

export const crearInfraccionesSuccess = createAction(
    '[Infracciones] Crear Infracciones succes',
    props<{ values: any }>()
);

export const crearInfraccionesError = createAction(
    '[Infracciones] Crear Infracciones',
    props<{ payload: any }>()
);

