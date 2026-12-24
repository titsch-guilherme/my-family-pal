// Texts of the Operadores screen, from the catalog. `t` follows the UI language (`<html lang>`, RNF-I18N-001).
import { localized } from '@mfp/web-navigation';
import type { OperatorRole } from '../../../domain/operator.ts';
import { EN_US, PT_BR, type Texts } from './texts.generated.ts';

export const t: Texts = localized<Texts>({ 'pt-BR': PT_BR, 'en-US': EN_US });

const ROLE = {
  'platform-admin': 'roleAdmin',
  support: 'roleSupport',
  'catalog-curator': 'roleCurator',
  'read-only': 'roleRead',
} as const satisfies Record<OperatorRole, keyof Texts['ops']>;

export const roleName = (role: OperatorRole): string => t.ops[ROLE[role]];
export const roleNames = (roles: readonly OperatorRole[]): string => roles.map(roleName).join(', ');
