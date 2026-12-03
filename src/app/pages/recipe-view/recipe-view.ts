import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ChefBadge } from '../../components/chef-badge/chef-badge';
import { Icon } from '../../components/icon/icon';
import { Logo } from '../../components/logo/logo';
import { NutritionTable } from '../../components/nutrition-table/nutrition-table';
import { Popup } from '../../components/popup/popup';
import { PopupContent } from '../../models/popup-content';
import { RecipeDetail } from '../../models/recipe-detail';
import { CUISINE_TILES, DIET_OPTIONS, labelOf, TIME_OPTIONS } from '../../models/recipe-options';
import { AmountLabelPipe } from '../../pipes/amount-label-pipe';
import { RecipeResults } from '../../services/recipe-results';

/** Page showing one complete recipe. */
@Component({
  selector: 'app-recipe-view',
  imports: [RouterLink, Logo, Icon, Popup, ChefBadge, NutritionTable, AmountLabelPipe],
  templateUrl: './recipe-view.html',
  styleUrl: './recipe-view.scss',
})
export class RecipeView implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly results = inject(RecipeResults);
  private readonly from = this.route.snapshot.queryParamMap.get('from');
  readonly recipe = signal<RecipeDetail | null>(null);
  readonly notFound = signal(false);
  readonly notFoundContent: PopupContent = {
    title: 'Ups! Recipe not found...',
    text: 'We could not load this recipe. Please pick another one from the cookbook.',
    action: 'Go to cookbook',
    target: '/cookbook',
  };

  readonly chefs = computed(() =>
    Array.from({ length: this.recipe()?.helpers ?? 0 }, (_, i) => i + 1),
  );
  readonly dietLabel = computed(() => labelOf(DIET_OPTIONS, this.recipe()?.diet));
  readonly timeLabel = computed(() => labelOf(TIME_OPTIONS, this.recipe()?.time_category));

  private readonly cuisine = this.route.snapshot.queryParamMap.get('cuisine');
  private readonly page = this.route.snapshot.queryParamMap.get('page') ?? '1';

  /** Target and text of the back link, depending on where the user came from. */
  readonly back = computed(() => {
    const recipe = this.recipe();
    const tile = CUISINE_TILES.find((t) => t.value === this.cuisine);
    if (this.from === 'results' && recipe) {
      return { link: ['/results', recipe.batch_id], query: {}, label: 'Recipe results' };
    }
    if (this.from === 'category' && tile) {
      return { link: ['/cookbook', tile.value], query: { page: this.page }, label: tile.label };
    }
    return { link: ['/cookbook'], query: {}, label: 'Cookbook' };
  });

  /** Loads the recipe when the page opens. */
  ngOnInit(): void {
    void this.load();
  }

  /** Loads the recipe from the route and flags a missing or failed result. */
  private async load(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    try {
      this.recipe.set(await this.results.loadOne(id));
    } catch {
      this.recipe.set(null);
    }
    this.notFound.set(this.recipe() === null);
  }
}