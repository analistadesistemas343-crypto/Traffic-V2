import { Action, createReducer, on, createSelector } from '@ngrx/store';
import * as rangeActions from '../actions/ranges.actions';
import { IRanges } from '../../interfaces/IRanges';


export interface State {
    range: IRanges;
}

const rangeDefault: IRanges = {
    statusCode: "",
    data: [
        {
            Id: 3,
            Rango_Inicial: "1",
            Rango_Final: "",
            Estado: true,
            FechaCreacion: new Date(),
            rangos: [
                {
                    id: 1,
                    used: false,
                    number: "",
                    created: new Date(),
                    excluded: false,
                    id_comparendo: null
                }
            ]
        }
    ],
    headers: [
        "Id",
        "Rango_Inicial",
        "Rango_Final",
        "Estado",
        "FechaCreacion",
        "Acciones"
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}

export const rangeInitialState: State = {
    range: rangeDefault
}

const _rangeReducer = createReducer(rangeInitialState,

    on( rangeActions.cargarRanges, (state, {limit, offset}) => ({  
        ...state,
        limit: limit,
        offset: offset
    })),

    on( rangeActions.cargarRangesSuccess, (state, { ranges }) => ({ 
        ...state, 
        ...ranges, 
    })),

    on( rangeActions.cargarRangesError, (state, { payload }) => ({ 
        ...state, 
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    })),

    on(rangeActions.crearRangesSuccess, (state, {values}) => ({
        ...state,
        values
    }))
)

export function rangeReducer(state:any, action: Action) {
    return _rangeReducer(state, action)
}
