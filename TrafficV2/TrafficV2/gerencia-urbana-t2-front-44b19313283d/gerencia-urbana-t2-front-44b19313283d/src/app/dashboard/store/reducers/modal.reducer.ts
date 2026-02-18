import { Action, createReducer, on } from '@ngrx/store';
import { cargarComponentsModal } from '../actions/modal.actions';

export interface State {
    properties: any;
}


const modalInitialState: State = {
    properties: {
        message: '',
        icon: '',
        messageButton: '',
        action: '',
        styleButton: ''
        
    }
}

const _modalReducer = createReducer(modalInitialState, 
    
    on( cargarComponentsModal, (state, {properties, component, fbuilt, valuesToEdit, aditionalParams }) => {

        return {  
            ...state,
            properties,
            component,
            fbuilt,
            valuesToEdit,
            aditionalParams
        }
    }),

)

export function modalReducer(state:any, action: Action) {
    return _modalReducer(state, action);
}