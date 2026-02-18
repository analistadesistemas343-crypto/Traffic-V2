import { createAction, props } from '@ngrx/store';

export const cargarComponentsModal = createAction(
    '[Infracciones] Cargar Informacion modal infracciones',
    props<{properties: any, component: string, fbuilt: any, valuesToEdit: any, aditionalParams?: any }>()
);

export const cargarComponentsModalSecretaries = createAction(
    '[Infracciones] Cargar Informacion modal infracciones',
    props<{properties: any, component: string, fbuilt: any, valuesToEdit: any, aditionalParams?: any }>()
);
