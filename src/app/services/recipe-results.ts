import { inject, Injectable } from '@angular/core';
import { CategoryPage, CategoryRecipe, Recipe, RecipeCard, RecipeRow, toRecipe } from '../models/recipe';
import { Supabase } from './supabase';
import { RecipeDetail } from '../models/recipe-detail';
import { Cuisine } from '../models/recipe-options';

/** Loads the generated recipes from Supabase. */
@Injectable({ providedIn: 'root' })
export class RecipeResults {
  private readonly supabase = inject(Supabase);

  /**
   * Loads all recipes of one generation batch.
   * @param batchId Id returned by the n8n workflow.
   * @returns The recipes in creation order.
   */
  async loadBatch(batchId: string): Promise<Recipe[]> {
    const { data, error } = await this.supabase.client
      .from('recipes')
      .select('id, title, cooking_time_min, cuisine, time_category')
      .eq('batch_id', batchId)
      .order('created_at');
    if (error) throw error;
    return ((data ?? []) as RecipeRow[]).map(toRecipe);
  }

    /**
   * Loads one complete recipe.
   * @param id The recipe id.
   * @returns The recipe, or null if it does not exist.
   * @throws The Supabase error if the query fails, e.g. for an invalid id.
   */
  async loadOne(id: string): Promise<RecipeDetail | null> {
    const { data, error } = await this.supabase.client
      .from('recipes')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data as RecipeDetail | null;
  }

    /**
   * Loads the most liked recipes.
   * @param limit Maximum number of recipes.
   * @returns Recipes sorted by likes, newest first on ties.
   */
  async loadMostLiked(limit: number): Promise<RecipeCard[]> {
    const { data, error } = await this.supabase.client
      .from('recipes')
      .select('id, title, cooking_time_min, likes')
      .order('likes', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as RecipeCard[];
  }

    /**
   * Loads one page of recipes of a cuisine, newest first.
   * @param cuisine The cuisine to load.
   * @param page The page number, starting at 1.
   * @param size Recipes per page.
   * @returns The rows of the page and the total count.
   */
  async loadByCuisine(cuisine: Cuisine, page: number, size: number): Promise<CategoryPage> {
    const from = (page - 1) * size;
    const { data, count, error } = await this.supabase.client
      .from('recipes')
      .select('id, title, cooking_time_min, diet, time_category, likes', { count: 'exact' })
      .eq('cuisine', cuisine)
      .order('created_at', { ascending: false })
      .range(from, from + size - 1);
    if (error) throw error;
    return { rows: (data ?? []) as CategoryRecipe[], total: count ?? 0 };
  }
}