import { createAction, props } from '@ngrx/store';

export const cargarRanges = createAction(
    '[Ranges] Cargar Ranges',
    props<{ limit?:number, offset?:number }>()
);

export const cargarRangesSuccess = createAction(
    '[Ranges] Cargar Ranges Success',
    props<{ ranges: any }>()
);

export const cargarRangesError = createAction(
    '[Ranges] Cargar Ranges Error',
    props<{ payload: any }>()
);


export const crearRanges = createAction(
    '[Ranges] Crear Ranges',
    props<{ values: any }>()
);

export const crearRangesSuccess = createAction(
    '[Ranges] Crear Ranges succes',
    props<{ values: any }>()
);

export const crearRangesError = createAction(
    '[Ranges] Crear Ranges',
    props<{ payload: any }>()
);
