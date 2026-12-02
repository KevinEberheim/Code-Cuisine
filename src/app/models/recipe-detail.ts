import { Ingredient } from './ingredient';
import { CookingTime, Cuisine, Diet } from './recipe-options';

/** One step of a recipe, assigned to a helper. */
export interface RecipeStep {
  order: number;
  title: string;
  text: string;
  helper: number;
  parallel_with: number[];
}

/** Calories and macronutrients. */
export interface Macros {
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

/** Nutrition per portion and for the whole recipe. */
export interface NutritionInfo {
  per_portion: Macros;
  total: Macros;
}

/** Which nutrition values are shown. */
export type NutritionMode = keyof NutritionInfo;

/** A row of the nutrition table. */
export interface NutritionItem {
  label: string;
  value: string;
  percent: number | null;
}

/** A complete recipe as stored in the recipes table. */
export interface RecipeDetail {
  id: string;
  batch_id: string;
  title: string;
  cooking_time_min: number;
  time_category: CookingTime;
  cuisine: Cuisine;
  diet: Diet;
  portions: number;
  helpers: number;
  likes: number;
  used_ingredients: Ingredient[];
  extra_ingredients: Ingredient[];
  steps: RecipeStep[];
  nutrition: NutritionInfo;
}

/**
 * Builds the table rows. Percentages are the share of each macro in the macro calories.
 * @param m The macros to show.
 * @returns Energy, protein, fat and carbs.
 */
export function nutritionItems(m: Macros): NutritionItem[] {
  const energy = { protein: m.protein_g * 4, fat: m.fat_g * 9, carbs: m.carbs_g * 4 };
  const sum = energy.protein + energy.fat + energy.carbs;
  const pct = (part: number) => (sum > 0 ? Math.round((part / sum) * 100) : 0);
  return [
    { label: 'Energy', value: `${m.kcal} kcal`, percent: null },
    { label: 'Protein', value: `${m.protein_g}g`, percent: pct(energy.protein) },
    { label: 'Fat', value: `${m.fat_g}g`, percent: pct(energy.fat) },
    { label: 'Carbs', value: `${m.carbs_g}g`, percent: pct(energy.carbs) },
  ];
}