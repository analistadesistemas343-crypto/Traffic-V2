import { Action, createReducer, on, createSelector } from '@ngrx/store';
import * as userActions from '../actions/user.actions';
import { IUser } from '../../interfaces/IUser';


export interface State {
    users: IUser;
}

const usersDefault: IUser = {
    statusCode: "",
    data: [
        {
            Id: 54,
            Nombre_Completo: "",
            Identificacion_type: "",
            Identificacion: "",
            Email: "",
            Rol: "",
            Rol_id: 12,
            Secretarie: "",
            Secretarie_id: 3,
            Creado: new Date(),
            Estatus: "",
            Activo: true,
            Es_agente: true,
            files: [
                {
                    id: 65,
                    type: "",
                    path: "",
                    filetype: "",
                    filename: "",
                    folderS3: "",
                    original_file_name: ""
                }
            ],
            nombre_apellido: {
                name: "",
                last_name: ""
            }
        }
    ],
    "headers": [
        "Id",
        "Nombre Completo",
        "Identificacion",
        "Email",
        "Rol",
        "Creado",
        "Activo",
        "Acciones"
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}


export const usersInitialState: State = {
    users: usersDefault
}

const _usersReducer = createReducer(usersInitialState,

    on( userActions.cargarUsuarios, (state, {limit, offset}) => ({  
        ...state,
        limit: limit,
        offset: offset
    })),

    on( userActions.cargarUsuariosSuccess, (state, { secretarias }) => ({ 
        ...state, 
        ...secretarias, 
    })),

    on( userActions.cargarUsuariosError, (state, { payload }) => ({ 
        ...state, 
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    })),

    on(userActions.crearUsuariosSuccess, (state, {values}) => ({
        ...state,
        values
    }))
)

export function usersReducer(state:any, action: Action) {
    return _usersReducer(state, action)
}
