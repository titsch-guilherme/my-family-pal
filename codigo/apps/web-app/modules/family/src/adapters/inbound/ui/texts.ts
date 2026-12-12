// Texts of the family screens in en-US (primary) and pt-BR. The texts come from the catalog
// 01-requisitos-funcionais/_artefatos/catalogo-de-textos (generated into texts.generated.ts); this file only
// assembles the few texts that pick a variant at runtime. `t` follows the UI language (`<html lang>`, RNF-I18N-001).
import { localized, uiLocale, type SiteLocale } from '@mfp/web-navigation';
import { EN_US, PT_BR, type Texts } from './texts.generated.ts';

const assemble = (c: Texts) => ({
  ...c,
  adult: {
    ...c.adult,
    deleteFamilyItems: (family: string, adults: string, dependents: string) => [
      c.adult.deleteFamilyItem1(family),
      adults ? c.adult.deleteFamilyLosingAccess(adults) : c.adult.deleteFamilyPendingInvites,
      dependents ? c.adult.deleteFamilyDeleted(dependents) : c.adult.deleteFamilyDeletedNoDependents,
      c.adult.deleteFamilyCantUndo,
    ],
  },
  dependent: {
    ...c.dependent,
    linkedBody: (name: string, email?: string) => (email ? c.dependent.linkedBodyEmail(name, email) : c.dependent.linkedBody(name)),
  },
});

export type FamilyTexts = ReturnType<typeof assemble>;

export const t: FamilyTexts = localized<FamilyTexts>({ 'pt-BR': assemble(PT_BR), 'en-US': assemble(EN_US) });

const DATES: Record<SiteLocale, Intl.DateTimeFormat> = {
  'pt-BR': new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' }),
  'en-US': new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long' }),
};
/** "14 de dezembro" in pt-BR, "December 14" in en-US. */
export const formatDate = (iso: string): string => DATES[uiLocale()].format(new Date(iso));
