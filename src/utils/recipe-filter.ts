/** Library filters: which chips to offer and what each one keeps. */

import { BREWERS } from '@/constants/brewers';
import type { BrewerId, BrewRecipe } from '@/types';

export type RecipeFilter = 'all' | 'favorites' | 'mine' | 'iced' | BrewerId;

type Filterable = Pick<BrewRecipe, 'isFavorite' | 'isStarter' | 'brewer' | 'iceG'>;

function matches(recipe: Filterable, filter: RecipeFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'favorites':
      return recipe.isFavorite;
    case 'mine':
      return !recipe.isStarter;
    case 'iced':
      return recipe.iceG != null;
    default:
      return recipe.brewer === filter;
  }
}

export function filterRecipes<T extends Filterable>(recipes: T[], filter: RecipeFilter): T[] {
  return filter === 'all' ? recipes : recipes.filter((recipe) => matches(recipe, filter));
}

/** The fixed filters, then only the drippers and styles the library contains. */
export function recipeFilters(recipes: Filterable[]): RecipeFilter[] {
  const present = [...BREWERS.map((brewer) => brewer.id), 'iced' as const].filter((filter) =>
    recipes.some((recipe) => matches(recipe, filter))
  );
  return ['all', 'favorites', 'mine', ...present];
}
