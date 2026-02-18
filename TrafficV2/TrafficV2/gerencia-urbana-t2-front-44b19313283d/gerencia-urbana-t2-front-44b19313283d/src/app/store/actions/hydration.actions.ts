import { createAction, props } from "@ngrx/store";
import { User } from '../../auth/interfaces/Iuser.interface';

export const hydrate = createAction("[Hydration] Hydrate");

export const hydrateSuccess = createAction(
  "[Hydration] Hydrate Success",
  props<{ state: User }>()
);

export const hydrateFailure = createAction("[Hydration] Hydrate Failure");