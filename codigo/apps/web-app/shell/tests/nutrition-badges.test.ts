import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const styles = read('../../../../pacotes/ui-web/src/styles.css');
const components = read('../../../../../05-design/design-system/componentes/mfp-components.css');
const rule = (css: string, selector: string) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find((m) => m[1]!.trim() === selector)?.[2] ?? '';

describe('Allergen badges (RF-ALI-RESTRICAO-005)', () => {
  // jsdom has no layout, so the test reads the rule: the badge of the design system keeps one line, and
  // "Contém cereais com glúten (centeio, cevada, aveia contaminada)" is wider than a recipe card (DIV-2040).
  it('[RF-ALI-RESTRICAO-005] C02 O aviso mais largo que o cartão quebra a linha em vez de sair dele', () => {
    expect(rule(components, '.mfp-badge')).toMatch(/white-space:\s*nowrap/);
    const badge = rule(styles, '.mfp-nutri-chips .mfp-badge');
    expect(badge).toMatch(/white-space:\s*normal/);
    expect(badge).toMatch(/min-width:\s*0/);
    expect(rule(styles, '.mfp-nutri-chips')).toMatch(/flex-wrap:\s*wrap/);
  });
});
