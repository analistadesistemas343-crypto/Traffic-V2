import { createAction, props } from '@ngrx/store';



export const cargarWhiteLists = createAction(
    '[WhiteLists] Cargar WhiteLists',
    props<{ limit?:number, offset?:number }>()
);

export const cargarWhiteListsSuccess = createAction(
    '[WhiteLists] Cargar WhiteLists Success',
    props<{ whiteLists: any }>()
);

export const cargarWhiteListsError = createAction(
    '[WhiteLists] Cargar WhiteLists Error',
    props<{ payload: any }>()
);


export const crearWhiteLists = createAction(
    '[WhiteLists] Crear WhiteLists',
    props<{ values: any }>()
);

export const crearWhiteListsSuccess = createAction(
    '[WhiteLists] Crear WhiteLists succes',
    props<{ values: any }>()
);

export const crearWhiteListsError = createAction(
    '[WhiteLists] Crear WhiteLists',
    props<{ payload: any }>()
);

