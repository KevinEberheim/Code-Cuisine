import { Ingredient } from './ingredient';
import { CookingTime, Cuisine, Diet } from './recipe-options';

/** JSON payload sent to the n8n webhook. */
export interface GenerateRequest {
  ingredients: Ingredient[];
  portions: number;
  helpers: number;
  time: CookingTime;
  cuisine: Cuisine;
  diet: Diet;
  language: string;
}

/** Error codes returned by n8n or created by the client. */
export const ERROR_CODES = [
  'validation', 'insufficient', 'invalid_ingredient', 'quota', 'rate_limit',
  'ai_unavailable', 'ai_invalid', 'save_failed', 'timeout', 'network',
] as const;

export type GenerateErrorCode = (typeof ERROR_CODES)[number];

/** Error thrown when the generation fails. */
export interface GenerateError {
  code: GenerateErrorCode;
  reason?: string;
  items?: string[];
}