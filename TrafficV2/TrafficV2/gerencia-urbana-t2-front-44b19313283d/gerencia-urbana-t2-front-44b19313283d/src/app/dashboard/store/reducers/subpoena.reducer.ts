import { Action, createReducer, on, createSelector } from '@ngrx/store';
import * as subpoenaActions from '../actions/subpoena.actions'
import { IRanges } from '../../interfaces/IRanges';
import { IComparendo } from '../../interfaces/IComparendo';


export interface State {
    subpoena: IComparendo;
}

const subpoenaDefault: IComparendo = {
    statusCode: "",
    "data": [
        {
            Id: 11,
            Placa: "KTU255",
            fecha_infraccion: "04/09/2023",
            fecha_creacion: new Date,
            Ciudad: "Cúcuta",
            Infraccion: "D07",
            Usuario: "Walther garzon"
        }
    ],
    "headers": [
        "Id",
        "Placa",
        "fecha_infraccion",
        "fecha_creacion",
        "Ciudad",
        "Infraccion",
        "Usuario",
        "Acciones"
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}

export const subpoenaInitialState: State = {
    subpoena: subpoenaDefault
}

const _subpoenaReducer = createReducer(subpoenaInitialState,

    on( subpoenaActions.cargarSubpoena, (state, {limit, offset}) => ({  
        ...state,
        limit: limit,
        offset: offset
    })),

    on( subpoenaActions.cargarSubpoenaSuccess, (state, { subpoena }) => ({ 
        ...state, 
        ...subpoena, 
    })),
    on( subpoenaActions.cargarSubpoenaError, (state, { payload }) => ({ 
        ...state, 
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    })),

    on(subpoenaActions.crearSubpoenaSuccess, (state, {values}) => ({
        ...state,
        values
    })),

    on(subpoenaActions.retrySubpoenaSuccess, (state, { payload }) => ({
        ...state,
        retryResponse: payload
    })),

    on(subpoenaActions.retrySubpoenaError, (state, { payload }) => ({
        ...state,
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    }))
)

export function subpoenaReducer(state:any, action: Action) {
    return _subpoenaReducer(state, action)
}
