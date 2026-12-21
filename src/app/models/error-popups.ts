import { GenerateError } from './generate';
import { PopupContent } from './popup-content';

const TEXT_IP = 'You have used your 3 recipe generations for today. Please try again tomorrow.';
const TEXT_TOTAL = 'The daily limit of the app has been reached. Please try again tomorrow.';
const TEXT_RATE = 'Too many requests. Please wait a minute and try again.';
const TEXT_AI = 'The recipe generator is currently unavailable. Please try again later.';
const TEXT_GENERIC = 'Something went wrong. Please check your input and try again.';

const INGREDIENTS_POPUP: PopupContent = {
  title: 'Ups! Not quite enough...',
  text: 'It looks like some ingredient quantities aren’t sufficient for your selected servings. Please add or adjust quantities and try again.',
  action: 'Go back to ingredients',
  target: '/generate-recipe',
};

/**
 * Picks the message text for an error.
 * @param error The generation error.
 * @returns The text shown in the pop-up.
 */
function textFor(error: GenerateError): string {
  switch (error.code) {
    case 'quota': return error.reason === 'total' ? TEXT_TOTAL : TEXT_IP;
    case 'rate_limit': return TEXT_RATE;
    case 'ai_unavailable':
    case 'ai_invalid':
    case 'timeout': return TEXT_AI;
    default: return TEXT_GENERIC;
  }
}

/**
 * Builds the pop-up for entries that are not real ingredients.
 * @param items The rejected entries.
 * @returns Title, text and action of the pop-up.
 */
function invalidPopup(items: string[] = []): PopupContent {
  const names = items.slice(0, 3).map((i) => i.slice(0, 30)).join(', ');
  const text = names
    ? `We could not recognize "${names}" as an ingredient. Please check your input and try again.`
    : 'Some entries are not recognized as ingredients. Please check your input and try again.';
  return { ...INGREDIENTS_POPUP, title: 'Ups! Unknown ingredient...', text };
}

/**
 * Maps a generation error to the content of the error pop-up.
 * @param error The error thrown while generating recipes.
 * @returns Title, text and action of the pop-up.
 */
export function popupFor(error: GenerateError): PopupContent {
  if (error.code === 'invalid_ingredient') return invalidPopup(error.items);
  if (error.code === 'validation' || error.code === 'insufficient') return INGREDIENTS_POPUP;
  const action = { action: 'Go back to preferences', target: '/preferences' };
  return { title: 'Ups! Something went wrong...', text: textFor(error), ...action };
}