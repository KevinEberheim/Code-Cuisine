import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { ERROR_CODES, GenerateError, GenerateErrorCode, GenerateRequest } from '../models/generate';
import { IngredientList } from './ingredient-list';
import { RecipePreferences } from './recipe-preferences';

const TIMEOUT_MS = 60000;

/** Sends the ingredients and preferences to the n8n workflow. */
@Injectable({ providedIn: 'root' })
export class RecipeGenerator {
  private readonly list = inject(IngredientList);
  private readonly prefs = inject(RecipePreferences);

  /** Builds the JSON payload for the webhook from the current selection. */
  buildRequest(): GenerateRequest {
    return {
      ingredients: this.list.items(),
      portions: this.prefs.portions(),
      helpers: this.prefs.helpers(),
      time: this.prefs.time()!,
      cuisine: this.prefs.cuisine()!,
      diet: this.prefs.diet()!,
      language: navigator.language,
    };
  }

  /** Clears ingredients and preferences so the next recipe starts empty. */
  clearInput(): void {
    this.list.clear();
    this.prefs.reset();
  }

  /**
   * Requests the recipes from n8n.
   * @returns The batch id of the saved recipes.
   * @throws GenerateError if the request fails.
   */
  async generate(): Promise<string> {
    const response = await this.post();
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body.batch_id) throw this.toError(body);
    return body.batch_id;
  }

  /** Sends the POST request and converts network errors and timeouts. */
  private async post(): Promise<Response> {
    try {
      return await fetch(environment.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.buildRequest()),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      throw this.fromException(error);
    }
  }

  /**
   * Converts a thrown exception to a generation error.
   * @param error The caught exception.
   */
  private fromException(error: unknown): GenerateError {
    const timedOut = error instanceof DOMException && error.name === 'TimeoutError';
    return { code: timedOut ? 'timeout' : 'network' };
  }

  /**
 * Converts an n8n error body to a generation error.
 * @param body Parsed response body.
 */
  private toError(body: { error?: string; reason?: string; items?: unknown }): GenerateError {
    const known = ERROR_CODES.includes(body.error as GenerateErrorCode);
    const items = Array.isArray(body.items) ? body.items.filter((i) => typeof i === 'string') : undefined;
    return { code: known ? (body.error as GenerateErrorCode) : 'network', reason: body.reason, items };
  }
}