import { Action, createReducer, on } from '@ngrx/store';
import { sendInformationForms, resetFormValues } from '../actions/forms.actions';

export interface State {
    formValues: any;
}

const formInitialState: State = {
    formValues: {
        action: '',
        data: {}
    }
}

const _formReducer = createReducer(formInitialState, 
    
    on( sendInformationForms, (state, {action, data }) => ({
        ...state,
        action,
        data,
    })),

    on(resetFormValues, (state) => ({
        ...state
    }))
    
)


export function formReducer(state:any, action: Action) {
    return _formReducer(state, action);
}