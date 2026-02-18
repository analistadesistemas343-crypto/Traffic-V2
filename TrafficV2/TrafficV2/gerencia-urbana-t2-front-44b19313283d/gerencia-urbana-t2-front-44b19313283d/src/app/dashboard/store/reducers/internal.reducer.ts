import { Action, createReducer, on, createSelector } from '@ngrx/store';
import { crearInternal, crearInternalSuccess, crearInternalError, resetPostBody } from '../actions/internal.actions'
import { Iinternal } from '../../interfaces/IInternal.interfaces';


export interface State {
    internal: Iinternal;
}

const internalDefault: Iinternal = {
    statusCode: "",
    "data": [
        {
            "rango": "",
            "fecha": "05/03/2024, 08:09:18 pm",
            "ciudad": "Cúcuta",
            "infraccion": "C35",
            "infraction_desc": "NO REALIZAR LA REVISIÓN TECNICOMECANICA EN EL PLAZO LEGAL ESTABLECIDO",
            "estado": "Por Certificar",
            "placa": "KTU255"
            // "files": []
        }
    ],
    "headers": [
        "rango",
        "fecha",
        "ciudad",
        "infraccion",
        "estado",
        "placa",
        // "files"
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}

export const subpoenaInitialState: State = {
    internal: internalDefault
}

const _internalReducer = createReducer(subpoenaInitialState,
    on( crearInternal, (state, {body,limit, offset}) => ({  
        ...state,
        body: body,
        limit: limit,
        offset: offset
    })),
    on(crearInternalSuccess, (state, { internal }) => ({ 
        ...state, 
        internal, 
    })),
    on(resetPostBody, state => ({
        ...state,
        body: {}// Reset the post body
    })),
)

export function internalReducer(state:any, action: Action) {
    return _internalReducer(state, action)
}
