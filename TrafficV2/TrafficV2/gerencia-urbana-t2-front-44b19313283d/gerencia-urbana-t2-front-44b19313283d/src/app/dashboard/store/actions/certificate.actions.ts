import { createAction, props } from '@ngrx/store';

export const cargarSubpoenaCertificate = createAction(
    '[SubpoenaCertificate] Cargar SubpoenaCertificate',
    props<{ limit?:number, offset?:number }>()
);

export const cargarSubpoenaCertificateSuccess = createAction(
    '[SubpoenaCertificate] Cargar SubpoenaCertificate Success',
    props<{ subpoenaCertificate: any }>()
);

export const cargarSubpoenaCertificateError = createAction(
    '[SubpoenaCertificate] Cargar SubpoenaCertificate Error',
    props<{ payload: any }>()
);


export const crearSubpoenaCertificate = createAction(
    '[SubpoenaCertificate] Crear SubpoenaCertificate',
    props<{ values: any }>()
);

export const crearSubpoenaCertificateSuccess = createAction(
    '[SubpoenaCertificate] Crear SubpoenaCertificate succes',
    props<{ values: any }>()
);

export const crearSubpoenaCertificateError = createAction(
    '[SubpoenaCertificate] Crear SubpoenaCertificate',
    props<{ payload: any }>()
);
