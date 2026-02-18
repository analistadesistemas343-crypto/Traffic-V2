import * as infractionsReducers from './infractions.reducer';
import * as modalReducer from './modal.reducer';
import * as formReducer from './forms.reducers';

import { AppState } from '../../../app.reducer';
import { createFeatureSelector, createSelector, ActionReducerMap, combineReducers, createFeature } from '@ngrx/store';
import * as rootReducer from '../../../store/reducers/ui.reducer';
import { authReducer } from '../../../store/reducers/auth.reducer';


export interface AppStateWithInfractions {
    infractions: infractionsReducers.State
}


export interface AppStateWithModal {
    properties: modalReducer.State
}

export interface AppStateWithForms { 
    formValues: formReducer.State
}




// export interface DahboardModuleState {
//     infractions: infractionsReducers.State;
//     modal: modalReducer.State;
// }

// export interface StateDashboard {
//     userModule: DahboardModuleState;    
// }

// // export const reducers: ActionReducerMap<DahboardModuleState> = {
// //     infractions: infractionsReducers.infractionsReducer,
// //     modal: modalReducer.modalReducer
// // };


// export const reducers = combineReducers({
//     infractions: infractionsReducers.infractionsReducer,
//     modal: modalReducer.modalReducer
//   });

// //   export const yourFeature = createFeature<DahboardModuleState>({
// //     name: 'modal',
// //     reducer: reducers.
// //   });

// export const selectUserModuleState = createFeatureSelector<DahboardModuleState>('dasboardModule');

// export const infractionState = createSelector(
//     selectUserModuleState, (state: DahboardModuleState) => state.infractions
// );

// export const modalState = createSelector(
//     selectUserModuleState, (state: DahboardModuleState) => state.modal
// );
