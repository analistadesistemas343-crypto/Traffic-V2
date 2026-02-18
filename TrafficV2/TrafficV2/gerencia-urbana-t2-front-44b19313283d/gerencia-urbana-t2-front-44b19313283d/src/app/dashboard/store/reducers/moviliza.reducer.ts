import { Action, createReducer, on, createSelector } from '@ngrx/store';
import * as movilizaActions from '../actions/moviliza.actions'
import { IRanges } from '../../interfaces/IRanges';
import { IComparendo } from '../../interfaces/IComparendo';
import { IMovilizaReponse } from '../../interfaces/IMoviliza';


export interface State {
    moviliza: IMovilizaReponse;
}

const movilizaDefault: IMovilizaReponse = {
    statusCode: "",
    "data": [
        {
            "Id": 216,
            "Placa": "VBR542",
            "fecha_infraccion": new Date(),
            "fecha_creacion": "16/10/2023, 06:02:49 pm",
            "Ciudad": "Cúcuta",
            "Infraccion": "D10",
            "Estado": "Emitido",
            "id_moviliza": "1696871744351",
            "cargado_status": "1",
            "desc_moviliza": "Carga Exitosa"
        }
    ],
    "headers": [
        "Id",
        "Placa",
        "fecha_infraccion",
        "fecha_creacion",
        "Ciudad",
        "Infraccion",
        "Estado",
        "id_moviliza"
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}

export const movilizaInitialState: State = {
    moviliza: movilizaDefault
}

const _movilizaReducer = createReducer(movilizaInitialState,

    on(movilizaActions.cargarMoviliza, (state, { limit, offset }) => ({
        ...state,
        limit: limit,
        offset: offset
    })),

    on(movilizaActions.cargarMovilizaSuccess, (state, { moviliza }) => ({
        ...state,
        ...moviliza,
    })),

    on(movilizaActions.cargarMovilizaError, (state, { payload }) => ({
        ...state,
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    })),

    on(movilizaActions.crearMovilizaSuccess, (state, { values }) => ({
        ...state,
        values
    }))
)

export function movilizaReducer(state: any, action: Action) {
    return _movilizaReducer(state, action)
}
