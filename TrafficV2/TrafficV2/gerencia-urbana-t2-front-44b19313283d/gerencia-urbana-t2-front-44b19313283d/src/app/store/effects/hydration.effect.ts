import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType, OnInitEffects } from "@ngrx/effects";
import { Action, Store, select } from '@ngrx/store';
import { distinctUntilChanged, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { State } from '../reducers/auth.reducer';
import * as HydrationActions from "../actions/hydration.actions";
import ls from 'localstorage-slim';
import { selectAuthUser } from '../selector/auth.selector';

// @Injectable()
// export class HydrationEffects implements OnInitEffects {
//   hydrate$ = createEffect(() =>
//     this.action$.pipe(
//       ofType(HydrationActions.hydrate),
//       map(() => {
//         // const storageValue = localStorage.getItem("state");
//         const storageValue: any = ls.get('state', { decrypt: true }); 
//         if (storageValue) {
//           try {
//             const state = JSON.parse(storageValue);
//             return HydrationActions.hydrateSuccess({ state });
//           } catch {
//             localStorage.removeItem("state");
//           }
//         }
//         return HydrationActions.hydrateFailure();
//       })
//     )
//   );

//   serialize$ = createEffect(
//     () =>
//       this.action$.pipe(
//         ofType(
//           HydrationActions.hydrateSuccess,
//           HydrationActions.hydrateFailure
//         ),
//         switchMap(() => this.store),
//         distinctUntilChanged(),
//         // tap(state => localStorage.setItem("state", JSON.stringify(state)))
//         tap(state => ls.set('state', JSON.stringify(state), { encrypt: true }))
//       ),
//     { dispatch: false }
//   );

//   constructor(private action$: Actions, private store: Store<State>) {}

//   ngrxOnInitEffects(): Action {
//     return HydrationActions.hydrate();
//   }
// }
