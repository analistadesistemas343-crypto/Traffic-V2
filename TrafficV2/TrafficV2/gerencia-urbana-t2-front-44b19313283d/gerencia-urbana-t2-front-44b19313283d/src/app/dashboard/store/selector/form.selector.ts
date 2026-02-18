
import { createFeatureSelector, createSelector } from '@ngrx/store';

import { State } from '../reducers/forms.reducers'

export const formtest = createFeatureSelector<State>('form');

export const getFormSecre = createSelector(
    formtest,
    (state: State) => state.formValues
);