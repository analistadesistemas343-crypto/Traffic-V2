import { createAction, props } from '@ngrx/store';
import { User } from '../../auth/interfaces/Iuser.interface';




export const setUser = createAction(
    '[Auth] setUser',
    props<{user: User}>()
)


export const unSetUser = createAction('[Auth] unSetUser')