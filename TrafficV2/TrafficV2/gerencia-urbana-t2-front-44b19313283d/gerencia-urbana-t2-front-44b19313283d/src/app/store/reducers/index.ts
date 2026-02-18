export { State, authReducer } from './auth.reducer';

import * as authReducer from './auth.reducer';

export interface AppStateAuth {
    infractions: authReducer.State
}