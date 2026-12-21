import { Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';

const STORAGE_KEY = 'liked-recipes';

/** Sends likes to n8n and remembers the liked recipes of this browser. */
@Injectable({ providedIn: 'root' })
export class Likes {
  private readonly ids = signal<string[]>(this.read());

  /**
   * Checks whether this browser already liked a recipe.
   * @param id The recipe id.
   */
  isLiked(id: string): boolean {
    return this.ids().includes(id);
  }

  /**
   * Sends a like or unlike and shows it at once. The change is undone if the request fails.
   * @param id The recipe id.
   * @param liked True to like, false to remove the like.
   * @returns The new number of likes.
   * @throws Error if the request fails.
   */
  async send(id: string, liked: boolean): Promise<number> {
    this.remember(id, liked);
    try {
      return await this.request(id, liked);
    } catch (error) {
      this.remember(id, !liked);
      throw error;
    }
  }

  /**
   * Posts the like state to the workflow.
   * @param id The recipe id.
   * @param liked True to like, false to remove the like.
   * @returns The new number of likes from the server.
   * @throws Error if the response is not valid.
   */
  private async request(id: string, liked: boolean): Promise<number> {
    const response = await fetch(environment.likeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, liked }),
      signal: AbortSignal.timeout(10000),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || typeof body.likes !== 'number') throw new Error('like failed');
    return body.likes;
  }

  /**
   * Stores the liked state in memory and in the local storage.
   * @param id The recipe id.
   * @param liked True if the recipe is now liked.
   */
  private remember(id: string, liked: boolean): void {
    this.ids.update((list) => (liked ? [...new Set([...list, id])] : list.filter((x) => x !== id)));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.ids()));
    } catch {
      /* storage unavailable, the state only lives in memory */
    }
  }

  /** Reads the liked recipe ids from the local storage. */
  private read(): string[] {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }
}