// The recipe being written survives leaving the form (to pick an ingredient or to register a food that is missing,
// RF-ALI-RECEITA-003 C05): kept per tab in sessionStorage, keyed by the recipe ("new" for a new one).

import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import type { RecipeForm } from '../../../domain/recipe.ts';

const KEY = (id: string) => `mfp.recipes.draft.${id}`;
const memory = new Map<string, RecipeForm>();
onFamilyForgotten(() => memory.clear());

export function loadDraft(id: string): RecipeForm | undefined {
  try {
    const raw = sessionStorage.getItem(KEY(id));
    return raw ? (JSON.parse(raw) as RecipeForm) : undefined;
  } catch {
    // sessionStorage unavailable: memory only.
    return memory.get(id);
  }
}

export function saveDraft(id: string, form: RecipeForm): void {
  memory.set(id, form);
  try {
    sessionStorage.setItem(KEY(id), JSON.stringify(form));
  } catch {
    // Memory keeps it for this page.
  }
}

export function clearDraft(id: string): void {
  memory.delete(id);
  try {
    sessionStorage.removeItem(KEY(id));
  } catch {
    // Nothing kept.
  }
}
