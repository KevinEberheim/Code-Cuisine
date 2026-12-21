import { computed, Injectable, signal } from '@angular/core';
import { CookingTime, Cuisine, Diet } from '../models/recipe-options';

const DEFAULT_PORTIONS = 2;
const DEFAULT_HELPERS = 1;

/** Holds the preferences chosen by the user, shared between pages. */
@Injectable({ providedIn: 'root' })
export class RecipePreferences {
  readonly portions = signal(DEFAULT_PORTIONS);
  readonly helpers = signal(DEFAULT_HELPERS);
  readonly time = signal<CookingTime | null>(null);
  readonly cuisine = signal<Cuisine | null>(null);
  readonly diet = signal<Diet | null>(null);

  /** True once time, cuisine and diet are all selected. */
  readonly isComplete = computed(
    () => !!this.time() && !!this.cuisine() && !!this.diet(),
  );

  /** Restores the default preferences. */
  reset(): void {
    this.portions.set(DEFAULT_PORTIONS);
    this.helpers.set(DEFAULT_HELPERS);
    this.time.set(null);
    this.cuisine.set(null);
    this.diet.set(null);
  }
}