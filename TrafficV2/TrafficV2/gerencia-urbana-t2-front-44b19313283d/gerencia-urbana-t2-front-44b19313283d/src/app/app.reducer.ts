import { ActionReducerMap, MetaReducer } from '@ngrx/store';
import * as auth from './store/reducers';
import * as ui from './store/reducers/ui.reducer'
import { hydrationMetaReducer } from './store/reducers/hydration.reducer';


export interface AppState {
    ui: ui.State
    // auth: auth.State
}



export const appReducers: ActionReducerMap<AppState> = {
    ui: ui.uiReducer,
    // auth: auth.authReducer,
}

export const metaReducers: MetaReducer[] = [hydrationMetaReducer];