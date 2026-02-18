import { Action, createReducer, on, createSelector } from '@ngrx/store';
import * as secretariesActions from '../actions/secretaries.actions';
import { ISecretaries } from '../../interfaces/ISecretaries.interfaces';


export interface State {
    secretaries: ISecretaries;
}

const secretariesDefault: ISecretaries = {
    statusCode: '',
    data: [
        {
            Id: 1,
            Nombre: '',
            Direccion: '',
            Email: '',
            Telefono: '',
            Email_Comparecer: '',
            Pagina: '',
            Por_Comparecer: '',
            Ciudad: '',
            Creado: new Date(),
            settings: {
                city: '',
                page: '',
                files: [],
                email_2: '',
                comparecer: "",
                days_attentions: '',
                working_hours_am: '',
                working_hours_pm: ''
            },
            nit: ''
        }
    ],
    headers: [
        "Id",
        "Nombre",
        "Direccion",
        "Email",
        "Telefono",
        "Email_Comparecer",
        "Pagina",
        "Por_Comparecer",
        "Ciudad",
        "Creado",
        "Acciones"
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}

export const secretariesInitialState: State = {
    secretaries: secretariesDefault
}

const _secretariesReducer = createReducer(secretariesInitialState,

    on( secretariesActions.cargarSecretarias, (state, {limit, offset}) => ({  
        ...state,
        limit: limit,
        offset: offset
    })),

    on( secretariesActions.cargarSecretariasSuccess, (state, { secretarias }) => ({ 
        ...state, 
        ...secretarias, 
    })),

    on( secretariesActions.cargarSecretariasError, (state, { payload }) => ({ 
        ...state, 
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    })),

    on(secretariesActions.crearSecretariasSuccess, (state, {values}) => ({
        ...state,
        values
    }))
)

export function secretariesReducer(state:any, action: Action) {
    return _secretariesReducer(state, action)
}
