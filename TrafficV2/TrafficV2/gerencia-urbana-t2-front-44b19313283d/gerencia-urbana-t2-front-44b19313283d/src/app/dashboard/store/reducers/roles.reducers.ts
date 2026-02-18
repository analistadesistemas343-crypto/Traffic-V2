import { Action, createReducer, on, createSelector } from '@ngrx/store';
import * as actionsActions from '../actions/roles.actions';
import { IRoles } from '../../interfaces/IRoles';


export interface State {
    roles: IRoles;
}

const rolesDefault: IRoles = {
    statusCode: "",
    data: [
        {
            id: 12,
            Nombre: "",
            Estatus: "",
            status: true,
            actions: [
                {
                    id: 1,
                    items: [
                        {
                            id: 6,
                            prefix: "",
                            fullName: "",
                            selected: true
                        },
                        {
                            id: 14,
                            prefix: "",
                            fullName: "",
                            selected: true
                        },
                        {
                            id: 15,
                            prefix: "",
                            fullName: "",
                            selected: false
                        }
                    ],
                    prefix: "",
                    expanded: true,
                    fullName: ""
                }
            ]
        }
    ],
    headers: [
        "id",
        "Nombre",
        "Estatus",
        "Acciones"
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}

export const rolesInitialState: State = {
    roles: rolesDefault
}

const _rolesReducer = createReducer(rolesInitialState,

    on( actionsActions.cargarRoles, (state, {limit, offset}) => ({  
        ...state,
        limit: limit,
        offset: offset
    })),

    on( actionsActions.cargarRolesSuccess, (state, { secretarias }) => ({ 
        ...state, 
        ...secretarias, 
    })),

    on( actionsActions.cargarRolesError, (state, { payload }) => ({ 
        ...state, 
        error: {
            url: payload.url,
            name: payload.name,
            message: payload.message
        }
    })),

    on(actionsActions.crearRolesSuccess, (state, {values}) => ({
        ...state,
        values
    }))
)

export function rolesReducer(state:any, action: Action) {
    return _rolesReducer(state, action)
}
