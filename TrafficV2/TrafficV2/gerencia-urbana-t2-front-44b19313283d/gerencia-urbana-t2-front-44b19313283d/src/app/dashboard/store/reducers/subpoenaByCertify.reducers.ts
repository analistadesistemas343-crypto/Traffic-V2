import { Action, createReducer, on, createSelector } from '@ngrx/store';
import * as subpoenaByCertifyActions from '../actions/subpoenaByCertify.actions'
import { IRanges } from '../../interfaces/IRanges';
import { IComparendo } from '../../interfaces/IComparendo';


export interface State {
    subpoenaByCertify: IComparendo;
}

const subpoenaByCertifyDefault: IComparendo = {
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

export const subpoenaByCertifyInitialState: State = {
    subpoenaByCertify: subpoenaByCertifyDefault
}

const _subpoenaByCertifyReducer = createReducer(subpoenaByCertifyInitialState,

    on( subpoenaByCertifyActions.cargarSubpoenaByCertify, (state, {limit, offset}) => ({  
        ...state,
        limit: limit,
        offset: offset
    })),

    on( subpoenaByCertifyActions.cargarSubpoenaByCertifySuccess, (state, { subpoenaByCertify }) => ({ 
        ...state, 
        ...subpoenaByCertify, 
    })),

    on( subpoenaByCertifyActions.cargarSubpoenaByCertifyError, (state, { payload }) => ({ 
        ...state, 
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    })),

    on(subpoenaByCertifyActions.crearSubpoenaByCertifySuccess, (state, {values}) => ({
        ...state,
        values
    }))
)

export function subpoenaByCertifyReducer(state:any, action: Action) {
    return _subpoenaByCertifyReducer(state, action)
}
