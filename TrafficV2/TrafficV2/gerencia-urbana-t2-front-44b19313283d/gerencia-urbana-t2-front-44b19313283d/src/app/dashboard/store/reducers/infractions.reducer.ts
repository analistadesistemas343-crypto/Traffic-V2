import { Action, createReducer, on, createSelector } from '@ngrx/store';
import { cargarInfracciones, cargarInfraccionesSuccess, cargarInfraccionesError, crearInfracciones, crearInfraccionesSuccess } from '../actions/infractions.actions';
import { IInfraction } from '../../interfaces/infractions.interface';
import { AppState } from '../../../app.reducer';



export interface State {
    infraction: IInfraction;
}


const infractionDefault: IInfraction = {
    statusCode: '',
    data: [
        {
            Id: 1,
            Codigo: '',
            Descripción: '',
            Valor: '',
            Intervalo_de_dias: '',
            Creado: new Date(),
        }
    ],
    headers: [
        "Id",
        "Codigo",
        "Descripción",
        "Valor",
        "Intervalo_de_dias",
        "Creado",
        "Acciones"
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}


export const infractionsInitialState: State = {
    infraction: infractionDefault
}


const _infractionsReducer = createReducer(infractionsInitialState,

    on( cargarInfracciones, (state, {limit, offset}) => ({  
        ...state,
        limit: limit,
        offset: offset
    })),

    on( cargarInfraccionesSuccess, (state, { infracciones }) => ({ 
        ...state, 
        ...infracciones, 
    })),

    on( cargarInfraccionesError, (state, { payload }) => ({ 
        ...state, 
        // loading: false,
        // loaded: false,
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    })),

    on(crearInfraccionesSuccess, (state, {values}) => ({
        ...state,
        values
    }))
)

export function infractionsReducer(state:any, action: Action) {
    return _infractionsReducer(state, action)
}
