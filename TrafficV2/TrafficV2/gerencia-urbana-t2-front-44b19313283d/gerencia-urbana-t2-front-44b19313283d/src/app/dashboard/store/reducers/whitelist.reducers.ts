import { Action, createReducer, on, createSelector } from '@ngrx/store';
import { cargarWhiteLists, cargarWhiteListsSuccess, cargarWhiteListsError, crearWhiteLists, crearWhiteListsSuccess } from '../actions/whitelist.actions';
import { IWhiteList } from '../../interfaces/whiteList.interface';
import { AppState } from '../../../app.reducer';



export interface State {
    whiteList: IWhiteList;
}


const whiteListDefault: IWhiteList = {
    statusCode: '',
    data: [
        {
            Id: 1,
            Ciudad: '',
            secretarie_id: 1,
            Placa: '',
            ['Fecha Creacion']: new Date(),
        }
    ],
    headers: [
        "Id",
        "Ciudad",
        "Placa",
        "Fecha Creacion",
        "Acciones"
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}


export const whiteListInitialState: State = {
    whiteList: whiteListDefault
}


const _whiteListReducer = createReducer(whiteListInitialState,

    on( cargarWhiteLists, (state, {limit, offset}) => ({  
        ...state,
        limit: limit,
        offset: offset
    })),

    on( cargarWhiteListsSuccess, (state, { whiteLists }) => ({ 
        ...state, 
        ...whiteLists, 
    })),

    on( cargarWhiteListsError, (state, { payload }) => ({ 
        ...state, 
        // loading: false,
        // loaded: false,
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    })),

    on(crearWhiteListsSuccess, (state, {values}) => ({
        ...state,
        values
    }))
)

export function whiteListReducer(state:any, action: Action) {
    return _whiteListReducer(state, action)
}
