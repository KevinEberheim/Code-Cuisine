import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Icon } from '../../components/icon/icon';
import { Logo } from '../../components/logo/logo';
import { Popup } from '../../components/popup/popup';
import { PopupContent } from '../../models/popup-content';
import { Recipe } from '../../models/recipe';
import { CUISINE_OPTIONS, Option, TIME_OPTIONS } from '../../models/recipe-options';
import { RecipeResults } from '../../services/recipe-results';
import { Footer } from '../../components/footer/footer';

/** Page showing the three generated recipe suggestions of one batch. */
@Component({
  selector: 'app-results',
  imports: [RouterLink, Logo, Icon, Popup, Footer],
  templateUrl: './results.html',
  styleUrl: './results.scss',
})
export class Results implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly results = inject(RecipeResults);
  readonly recipes = signal<Recipe[]>([]);
  readonly notFound = signal(false);
  readonly notFoundContent: PopupContent = {
    title: 'Ups! Recipes not found...',
    text: 'We could not load these recipes. Please generate new ones.',
    action: 'Generate new recipe',
    target: '/generate-recipe',
  };

  /** Labels of the cuisine and cooking time of the loaded recipes. */
  readonly chips = computed(() => {
    const first = this.recipes()[0];
    return [
      this.labelOf(CUISINE_OPTIONS, first?.cuisine),
      this.labelOf(TIME_OPTIONS, first?.timeCategory),
    ].filter((label): label is string => !!label);
  });

  /** Loads the recipes when the page opens. */
  ngOnInit(): void {
    void this.load();
  }

  /** Loads the batch from the route and flags an empty or failed result. */
  private async load(): Promise<void> {
    const batchId = this.route.snapshot.paramMap.get('batchId') ?? '';
    try {
      this.recipes.set(await this.results.loadBatch(batchId));
    } catch {
      this.recipes.set([]);
    }
    this.notFound.set(this.recipes().length === 0);
  }

  /**
   * Finds the display label of an option.
   * @param options All options of a group.
   * @param value The value to look up.
   * @returns The label, or undefined if not found.
   */
  private labelOf<T extends string>(options: Option<T>[], value?: T): string | undefined {
    return options.find((option) => option.value === value)?.label;
  }
}