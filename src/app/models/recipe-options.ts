/** Available cooking time categories. */
export type CookingTime = 'quick' | 'medium' | 'complex';

/** Available cuisines. */
export type Cuisine = 'german' | 'italian' | 'indian' | 'japanese' | 'gourmet' | 'fusion';

/** Available diets. */
export type Diet = 'vegetarian' | 'vegan' | 'keto' | 'none';

/** A selectable option with an optional small hint text. */
export interface Option<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

export const TIME_OPTIONS: Option<CookingTime>[] = [
  { value: 'quick', label: 'Quick', hint: 'up to 20min' },
  { value: 'medium', label: 'Medium', hint: '20-45min' },
  { value: 'complex', label: 'Complex', hint: 'over 45min' },
];

export const CUISINE_OPTIONS: Option<Cuisine>[] = [
  { value: 'german', label: 'German' },
  { value: 'italian', label: 'Italian' },
  { value: 'indian', label: 'Indian' },
  { value: 'japanese', label: 'Japanese' },
  { value: 'gourmet', label: 'Gourmet' },
  { value: 'fusion', label: 'Fusion' },
];

export const DIET_OPTIONS: Option<Diet>[] = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'keto', label: 'Keto' },
  { value: 'none', label: 'No preferences' },
];

/**
 * Finds the display label of an option.
 * @param options All options of a group.
 * @param value The value to look up.
 * @returns The label, or undefined if not found.
 */
export function labelOf<T extends string>(options: Option<T>[], value?: T): string | undefined {
  return options.find((option) => option.value === value)?.label;
}

/** A cuisine tile of the cookbook with its images. */
export interface CuisineTile {
  value: Cuisine;
  label: string;
  image: string;
  emoji: string;
  banner: string;
}

export const CUISINE_TILES: CuisineTile[] = [
  { value: 'italian', label: 'Italian cuisine', image: 'cuisine-italian', emoji: 'emoji-italian', banner: 'banner-italian' },
  { value: 'german', label: 'German cuisine', image: 'cuisine-german', emoji: 'emoji-german', banner: 'banner-german' },
  { value: 'japanese', label: 'Japanese cuisine', image: 'cuisine-japanese', emoji: 'emoji-japanese', banner: 'banner-japanese' },
  { value: 'gourmet', label: 'Gourmet cuisine', image: 'cuisine-gourmet', emoji: 'emoji-gourmet', banner: 'banner-gourmet' },
  { value: 'indian', label: 'Indian cuisine', image: 'cuisine-indian', emoji: 'emoji-indian', banner: 'banner-indian' },
  { value: 'fusion', label: 'Fusion cuisine', image: 'cuisine-fusion', emoji: 'emoji-fusion', banner: 'banner-fusion' },
];