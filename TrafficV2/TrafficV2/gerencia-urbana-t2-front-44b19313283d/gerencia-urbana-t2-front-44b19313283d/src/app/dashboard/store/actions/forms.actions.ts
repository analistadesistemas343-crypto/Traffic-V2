
import { createAction, props } from '@ngrx/store';


export const sendInformationForms = createAction(
    '[Formularios] Cargar Informacion de formularios',
    props<{action: any, data: any }>()
);


export const resetFormValues = createAction(
    '[Formularios] Resetar Informacion de formularios',

)