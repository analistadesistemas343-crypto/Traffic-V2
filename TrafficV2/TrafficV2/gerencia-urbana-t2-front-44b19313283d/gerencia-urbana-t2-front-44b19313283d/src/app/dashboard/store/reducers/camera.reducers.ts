import { Action, createReducer, on, createSelector } from '@ngrx/store';
import * as cameraActions from '../actions/camera.actions';
import { ISecretaries } from '../../interfaces/ISecretaries.interfaces';
import { ICameras } from '../../interfaces/ICamera.interfaces';


export interface State {
    camera: ICameras;
}

const cameraDefault: ICameras = {
    statusCode: '',
    data: [
        {
            Id: 1,
            Codigo: '',
            Nombre: '',
            Url: '',
            Estado: true,
            Tipo_Estado: '',
            Vel_max: '12',
            Ciudad: '',
            FechaCreacion: new Date(),
        }
    ],
    headers: [
        "Id",
        "Codigo",
        "Nombre",
        "Url",
        "Estado",
        "Tipo_Estado",
        "Vel_max",
        "Ciudad",
        "FechaCreacion",
        "Acciones"
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}

export const cameraInitialState: State = {
    camera: cameraDefault
}

const _cameraReducer = createReducer(cameraInitialState,

    on( cameraActions.cargarCameras, (state, {limit, offset}) => ({  
        ...state,
        limit: limit,
        offset: offset
    })),

    on( cameraActions.cargarCamerasSuccess, (state, { cameras }) => ({ 
        ...state, 
        ...cameras, 
    })),

    on( cameraActions.cargarCamerasError, (state, { payload }) => ({ 
        ...state, 
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    })),

    on(cameraActions.crearCamerasSuccess, (state, {values}) => ({
        ...state,
        values
    }))
)

export function cameraReducer(state:any, action: Action) {
    return _cameraReducer(state, action)
}
