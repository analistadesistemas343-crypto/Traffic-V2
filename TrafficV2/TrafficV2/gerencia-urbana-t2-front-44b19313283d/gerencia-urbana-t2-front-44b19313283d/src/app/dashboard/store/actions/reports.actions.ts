import { createAction, props } from '@ngrx/store';

export const crearReportsSubpoenas = createAction(
    '[ReportsSubpoenas] Crear ReportsSubpoenas',
    props<{ body?: any, limit?:number, offset?:number }>()
);

export const crearReportsSubpoenasSuccess = createAction(
    '[ReportsSubpoenas] Crear ReportsSubpoenas success',
    props<{ reportSubpoena: any }>()
);

export const crearReportsSubpoenasError = createAction(
    '[ReportsSubpoenas] Crear ReportsSubpoenas',
    props<{ payload: any }>()
);


export const resetPostBody = createAction('[ReportsSubpoenas] Reset Post Body');