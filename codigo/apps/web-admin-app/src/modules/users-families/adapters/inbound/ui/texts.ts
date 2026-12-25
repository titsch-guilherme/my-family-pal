// Texts of the search and of the records, from the catalog. `t` follows the UI language (`<html lang>`, RNF-I18N-001).
import { localized } from '@mfp/web-navigation';
import { EN_US, PT_BR, type Texts } from './texts.generated.ts';

export const t: Texts = localized<Texts>({ 'pt-BR': PT_BR, 'en-US': EN_US });
