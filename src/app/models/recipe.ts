import { CookingTime, Cuisine, Diet } from './recipe-options';

/** A generated recipe suggestion. */
export interface Recipe {
  id: string;
  title: string;
  cookingTime: number;
  cuisine: Cuisine;
  timeCategory: CookingTime;
}

/** Columns of the recipes table needed for the results page. */
export interface RecipeRow {
  id: string;
  title: string;
  cooking_time_min: number;
  cuisine: Cuisine;
  time_category: CookingTime;
}

/**
 * Converts a database row to a recipe.
 * @param row Row of the recipes table.
 * @returns The recipe.
 */
export function toRecipe(row: RecipeRow): Recipe {
  return {
    id: row.id,
    title: row.title,
    cookingTime: row.cooking_time_min,
    cuisine: row.cuisine,
    timeCategory: row.time_category,
  };
}

/** Short recipe data for cards in the cookbook. */
export interface RecipeCard {
  id: string;
  title: string;
  cooking_time_min: number;
  likes: number;
}

/** A row of the category list. */
export interface CategoryRecipe {
  id: string;
  title: string;
  cooking_time_min: number;
  diet: Diet;
  time_category: CookingTime;
  likes: number;
}

/** One page of the category list with the total number of recipes. */
export interface CategoryPage {
  rows: CategoryRecipe[];
  total: number;
}