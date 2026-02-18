import { Action, createReducer, on } from '@ngrx/store';
import { setUser, unSetUser } from '../actions';
import { User } from '../../auth/interfaces/Iuser.interface';

export interface State {
    user: User; 
}

const userDataDefault = {
    email: '',
    role: {
        id: 0,
        name: '',
        status: false,
    },
    menu: [
        {
            path: '',
            title:' ',
            type: '',
            icontype: '',
            collapse: '',
            children: [
                {
                    path: '',
                    title: '',
                    icontype: ''
                }
            ],
            actions: [
                {
                    id: 0,
                    prefix: '',
                    fullName: '',
                    selected: true
                }
            ]
        }
    ],
}

export const userInitialState: State = {
    user: userDataDefault
}



const _authReducer = createReducer(userInitialState,

    on(setUser, (state, { user }: any) => ({ ...state, user: {...user} })),
    on(unSetUser, state => ({ ...state, user: userDataDefault})),
)

export function authReducer(state:any, action: Action) {
    return _authReducer(state, action)
}