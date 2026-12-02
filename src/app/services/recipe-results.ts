import { inject, Injectable } from '@angular/core';
import { Recipe, RecipeRow, toRecipe } from '../models/recipe';
import { Supabase } from './supabase';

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
}