import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The stylesheet is shared by every module: a rule on the bare dock widened the main button of the Família screens.
const css = readFileSync(new URL('../../../../pacotes/ui-web/src/styles.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

describe('ActionDock main button width', () => {
  it('only Alimentação widens the main button; the other screens keep the 220 px of the design system', () => {
    const widened = [...css.matchAll(/([^{}]+)\{[^{}]*min-width:\s*280px[^{}]*\}/g)].map((m) => m[1]!.trim());
    expect(widened.length).toBeGreaterThan(0);
    for (const selector of widened) expect(selector).toMatch(/\.mfp-nutri-/);
  });
});
