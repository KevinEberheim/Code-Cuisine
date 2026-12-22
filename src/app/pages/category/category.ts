import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Icon } from '../../components/icon/icon';
import { Logo } from '../../components/logo/logo';
import { pageItems } from '../../models/pagination';
import { CategoryRecipe } from '../../models/recipe';
import {
  CUISINE_TILES, Cuisine, DIET_OPTIONS, labelOf, TIME_OPTIONS,
} from '../../models/recipe-options';
import { RecipeResults } from '../../services/recipe-results';

const PAGE_SIZE = 15;

/** Lists all recipes of one cuisine with pagination. */
@Component({
  selector: 'app-category',
  imports: [RouterLink, Logo, Icon],
  templateUrl: './category.html',
  styleUrl: './category.scss',
})
export class Category {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly results = inject(RecipeResults);
  private readonly params = toSignal(this.route.paramMap);
  private readonly query = toSignal(this.route.queryParamMap);

  readonly tile = computed(() =>
    CUISINE_TILES.find((t) => t.value === this.params()?.get('cuisine')),
  );
  readonly page = computed(() => Math.max(1, Number(this.query()?.get('page')) || 1));
  readonly shownPage = signal(1);
  readonly recipes = signal<CategoryRecipe[]>([]);
  readonly total = signal(0);
  readonly offset = computed(() => (this.shownPage() - 1) * PAGE_SIZE);
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / PAGE_SIZE)));
  readonly pages = computed(() => pageItems(this.shownPage(), this.pageCount()));

  /** Reloads the list whenever the cuisine or the page changes. */
  constructor() {
    effect(() => {
      const tile = this.tile();
      const page = this.page();
      if (tile) void this.load(tile.value, page);
      else void this.router.navigateByUrl('/cookbook');
    });
  }

  /**
   * Loads one page and shows it together with its page number.
   * A failed request shows an empty list. Outdated answers are ignored.
   * @param cuisine The cuisine to load.
   * @param page The page number.
   */
  private async load(cuisine: Cuisine, page: number): Promise<void> {
    try {
      const result = await this.results.loadByCuisine(cuisine, page, PAGE_SIZE);
      if (!this.isCurrent(cuisine, page)) return;
      this.total.set(result.total);
      if (page > this.pageCount()) return this.goTo(this.pageCount(), true);
      this.recipes.set(result.rows);
      this.shownPage.set(page);
    } catch {
      if (this.isCurrent(cuisine, page)) this.showEmpty(page);
    }
  }

    /**
   * Shows an empty list for a page, used when loading failed.
   * @param page The page that failed to load.
   */
  private showEmpty(page: number): void {
    this.recipes.set([]);
    this.total.set(0);
    this.shownPage.set(page);
  }

  /**
   * Checks whether a finished request still matches the current route.
   * @param cuisine The cuisine that was requested.
   * @param page The page that was requested.
   * @returns True if the answer is still wanted.
   */
  private isCurrent(cuisine: Cuisine, page: number): boolean {
    return this.tile()?.value === cuisine && this.page() === page;
  }

  /**
 * Opens another page of the list without adding a history entry for corrections.
 * @param page The target page number.
 * @param replace True to replace the current history entry.
 */
  goTo(page: number, replace = false): void {
    if (page < 1 || page > this.pageCount()) return;
    void this.router.navigate([], {
      queryParams: { page },
      queryParamsHandling: 'merge',
      replaceUrl: replace,
    });
  }

  /**
   * Label of the diet, or undefined for "no preferences".
   * @param diet The diet value of a recipe.
   */
  dietLabel(diet: string): string | undefined {
    return diet === 'none' ? undefined : labelOf(DIET_OPTIONS, diet as never);
  }

  /**
   * Label of the cooking time category.
   * @param value The time category of a recipe.
   */
  timeLabel(value: string): string | undefined {
    return labelOf(TIME_OPTIONS, value as never);
  }
}