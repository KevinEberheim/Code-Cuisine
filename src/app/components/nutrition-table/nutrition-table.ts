import { Component, computed, input, signal } from '@angular/core';
import { NutritionInfo, NutritionMode, nutritionItems } from '../../models/recipe-detail';

/** Nutrition table with a switch between per portion and total. */
@Component({
  selector: 'app-nutrition-table',
  templateUrl: './nutrition-table.html',
  styleUrl: './nutrition-table.scss',
})
export class NutritionTable {
  readonly nutrition = input.required<NutritionInfo>();
  readonly mode = signal<NutritionMode>('per_portion');
  readonly items = computed(() => nutritionItems(this.nutrition()[this.mode()]));
}