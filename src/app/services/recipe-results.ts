import { inject, Injectable } from '@angular/core';
import { Recipe, RecipeCard, RecipeRow, toRecipe } from '../models/recipe';
import { Supabase } from './supabase';
import { RecipeDetail } from '../models/recipe-detail';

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
}