import { createAction, props } from '@ngrx/store';

export const cargarSubpoenaByCertify = createAction(
    '[SubpoenaByCertify] Cargar SubpoenaByCertify',
    props<{ limit?:number, offset?:number }>()
);

export const cargarSubpoenaByCertifySuccess = createAction(
    '[SubpoenaByCertify] Cargar SubpoenaByCertify Success',
    props<{ subpoenaByCertify: any }>()
);

export const cargarSubpoenaByCertifyError = createAction(
    '[SubpoenaByCertify] Cargar SubpoenaByCertify Error',
    props<{ payload: any }>()
);


export const crearSubpoenaByCertify = createAction(
    '[SubpoenaByCertify] Crear SubpoenaByCertify',
    props<{ values: any }>()
);

export const crearSubpoenaByCertifySuccess = createAction(
    '[SubpoenaByCertify] Crear SubpoenaByCertify succes',
    props<{ values: any }>()
);

export const crearSubpoenaByCertifyError = createAction(
    '[SubpoenaByCertify] Crear SubpoenaByCertify',
    props<{ payload: any }>()
);
