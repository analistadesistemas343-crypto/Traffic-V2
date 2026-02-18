// hydration.reducer.ts
import { ActionReducer, INIT, UPDATE } from "@ngrx/store";
import { State } from './auth.reducer';
import ls from 'localstorage-slim';



export const hydrationMetaReducer = (
    reducer: ActionReducer<State>
): ActionReducer<State> => {
    return (state, action) => {
        if (action.type === INIT || action.type === UPDATE) {
        // if (action.type === INIT) {
            // const storageValue2 = localStorage.getItem("state2");
            const storageValue: any = ls.get('state', { decrypt: true });
            if (storageValue) {
                try {
                    return JSON.parse(storageValue);
                } catch {
                    localStorage.removeItem("state");
                }
            }
        }
        const nextState = reducer(state, action);
        // localStorage.setItem("state2", JSON.stringify(nextState));
        ls.set('state', JSON.stringify(nextState), { encrypt: true })
        return nextState;
    };
};
