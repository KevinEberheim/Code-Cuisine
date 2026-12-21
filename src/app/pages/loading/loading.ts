import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Logo } from '../../components/logo/logo';
import { Popup } from '../../components/popup/popup';
import { popupFor } from '../../models/error-popups';
import { GenerateError } from '../../models/generate';
import { PopupContent } from '../../models/popup-content';
import { RecipeGenerator } from '../../services/recipe-generator';

const MIN_DISPLAY_MS = 8000;

/** Shows a loading animation while n8n generates the recipes. */
@Component({
  selector: 'app-loading',
  imports: [Logo, Popup],
  templateUrl: './loading.html',
  styleUrl: './loading.scss',
})
export class Loading implements OnInit {
  private readonly router = inject(Router);
  private readonly generator = inject(RecipeGenerator);
  readonly error = signal<PopupContent | null>(null);

  /** Starts the recipe generation as soon as the page opens. */
  ngOnInit(): void {
    void this.generate();
  }

  /**
 * Waits until the minimum display time has passed.
 * @param startedAt Timestamp when the page started loading.
 */
  private async waitForMinimum(startedAt: number): Promise<void> {
    const remaining = MIN_DISPLAY_MS - (Date.now() - startedAt);
    if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
  }

  /** Requests the recipes and opens the results, or shows an error pop-up. */
  private async generate(): Promise<void> {
    const startedAt = Date.now();
    try {
      const batchId = await this.generator.generate();
      await this.waitForMinimum(startedAt);
      await this.router.navigate(['/results', batchId]);
      this.generator.clearInput();
    } catch (error) {
      await this.waitForMinimum(startedAt);
      this.error.set(popupFor(error as GenerateError));
    }
  }
}