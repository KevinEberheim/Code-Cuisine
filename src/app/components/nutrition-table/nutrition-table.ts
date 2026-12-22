import { Component, computed, input, signal } from '@angular/core';
import { NutritionInfo, NutritionMode, nutritionItems } from '../../models/recipe-detail';

type Item = ReturnType<typeof nutritionItems>[number];
type Row = { label: string; cells: Record<NutritionMode, Item> };

/** Nutrition table with a switch between per portion and total. */
@Component({
  selector: 'app-nutrition-table',
  templateUrl: './nutrition-table.html',
  styleUrl: './nutrition-table.scss',
})
export class NutritionTable {
  readonly nutrition = input.required<NutritionInfo>();
  readonly modes: NutritionMode[] = ['per_portion', 'total'];
  readonly mode = signal<NutritionMode>('per_portion');
  readonly rows = computed(() => this.buildRows(this.nutrition()));

  /**
   * Pairs the values of both modes per nutrient so the table keeps its size when switching.
   * @param info Nutrition data of the recipe.
   * @returns One row per nutrient with the cell of each mode.
   */
  private buildRows(info: NutritionInfo): Row[] {
    const total = nutritionItems(info.total);
    return nutritionItems(info.per_portion).map((item, i) => ({
      label: item.label,
      cells: { per_portion: item, total: total[i] },
    }));
  }
}