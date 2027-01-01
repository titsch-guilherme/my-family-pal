// What was typed in "Adicionar membro" stays while the person visits another destination (RF-APP-NAV-003,
// RN-APP-NAV-004). FamilyPage forgets it when Family shows any other screen, as a native back would. It is a person's
// name, so it is kept in memory only (nothing in sessionStorage) and only for the member who typed it.

import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';

export interface AddMemberDraft {
  readonly name: string;
  readonly dependent: boolean;
}

const EMPTY: AddMemberDraft = { name: '', dependent: false };
let kept: { readonly by: string; readonly draft: AddMemberDraft } | null = null;

export const loadAddMemberDraft = (memberId: string): AddMemberDraft => (kept?.by === memberId ? kept.draft : EMPTY);

export function keepAddMemberDraft(memberId: string, draft: AddMemberDraft): void {
  kept = { by: memberId, draft };
}

export function forgetAddMemberDraft(): void {
  kept = null;
}
onFamilyForgotten(forgetAddMemberDraft);
