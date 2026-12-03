import { Location } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Icon } from '../../components/icon/icon';
import { Logo } from '../../components/logo/logo';
import { RecipeCard } from '../../models/recipe';
import { CUISINE_TILES } from '../../models/recipe-options';
import { RecipeResults } from '../../services/recipe-results';
import { Footer } from '../../components/footer/footer';

const MOST_LIKED_COUNT = 3;

/** Cookbook page with the most liked recipes and the cuisine categories. */
@Component({
  selector: 'app-cookbook',
  imports: [RouterLink, Logo, Icon, Footer],
  templateUrl: './cookbook.html',
  styleUrl: './cookbook.scss',
})
export class Cookbook implements OnInit {
  private readonly results = inject(RecipeResults);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  readonly tiles = CUISINE_TILES;
  readonly top = signal<RecipeCard[]>([]);
  readonly loading = signal(true);

  /** Loads the most liked recipes when the page opens. */
  ngOnInit(): void {
    void this.load();
  }

  /** Goes one step back in the history, or to the start page if there is none. */
  back(): void {
    if (window.history.length > 1) this.location.back();
    else void this.router.navigateByUrl('/');
  }

  /** Loads the most liked recipes. A failed request shows no cards. */
  private async load(): Promise<void> {
    try {
      this.top.set(await this.results.loadMostLiked(MOST_LIKED_COUNT));
    } catch {
      this.top.set([]);
    }
    this.loading.set(false);
  }
}