import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { IngredientList } from '../services/ingredient-list';
import { RecipePreferences } from '../services/recipe-preferences';

/** Allows a route only if ingredients and preferences are set, otherwise redirects to the start page. */
export const readyGuard: CanActivateFn = () => {
  const ready = inject(IngredientList).items().length > 0 && inject(RecipePreferences).isComplete();
  return ready || inject(Router).createUrlTree(['/']);
};
