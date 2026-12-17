import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Until the generator of ADR-0025 exists, the colors of tokens.json are copied by hand to tokens.css, to the Android app
 * and to the iOS app. These tests fail when a copy drifts, and hold the contrast of the dark palette (ADR-0079).
 */
const root = resolve(import.meta.dirname, '../../../../..');
const read = (path: string) => readFileSync(resolve(root, path), 'utf8');

type Token = { $value: unknown };
const tokens = JSON.parse(read('05-design/design-system/tokens/tokens.json')) as {
  color: Record<string, Record<string, Token>>;
  semantic: Record<'light' | 'dark', Record<string, Token>>;
};

function resolved(theme: 'light' | 'dark', name: string): unknown {
  const value = tokens.semantic[theme][name]?.$value;
  const alias = typeof value === 'string' ? /^\{color\.(\w+)\.(\w+)\}$/.exec(value) : null;
  return alias ? tokens.color[alias[1]!]?.[alias[2]!]?.$value : value;
}

/** The opaque colors: the copies write translucent ones in their own formats. */
function palette(theme: 'light' | 'dark'): Record<string, string> {
  return Object.fromEntries(
    Object.keys(tokens.semantic[theme])
      .map((name) => [name, resolved(theme, name)] as const)
      .filter((entry): entry is readonly [string, string] => /^#[0-9A-F]{6}$/.test(String(entry[1]))),
  );
}

const camel = (name: string) => name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
const themes = ['light', 'dark'] as const;

describe('copies of the color tokens (ADR-0025)', () => {
  it.each(themes)('tokens.css has the %s colors of tokens.json', (theme) => {
    const css = read('05-design/design-system/tokens/tokens.css');
    const primitives = Object.fromEntries([...css.matchAll(/--mfp-color-([\w-]+): (#\w{6});/g)].map((m) => [m[1], m[2]]));
    const system = css.indexOf('@media (prefers-color-scheme: dark)');
    const forced = css.indexOf(':root[data-theme="dark"]');
    expect(system).toBeGreaterThan(0);
    expect(forced).toBeGreaterThan(system);
    const blocks = theme === 'light' ? [css.slice(0, system)] : [css.slice(system, forced), css.slice(forced)];
    for (const block of blocks) {
      for (const [name, value] of Object.entries(palette(theme))) {
        const alias = new RegExp(`--mfp-${name}: var\\(--mfp-color-([\\w-]+)\\)`).exec(block)?.[1];
        expect(`${name} ${primitives[alias ?? '']}`).toBe(`${name} ${value}`);
      }
    }
  });

  it.each(themes)('the Android app has the %s colors', (theme) => {
    const kotlin = read(
      'codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/theme/MfpColorTokens.kt',
    );
    const dark = kotlin.indexOf('darkTokens');
    const block = theme === 'light' ? kotlin.slice(0, dark) : kotlin.slice(dark);
    for (const [name, value] of Object.entries(palette(theme))) {
      expect(`${name} ${new RegExp(`\\b${camel(name)} = Color\\(0xFF(\\w{6})\\)`).exec(block)?.[1]}`).toBe(`${name} ${value.slice(1)}`);
    }
  });

  it.each(themes)('the iOS app has the %s colors', (theme) => {
    const swift = read('codigo/apps/app-ios/Packages/Core/Sources/MFPDesignSystem/Tokens.swift');
    for (const [name, value] of Object.entries(palette(theme))) {
      const pair = new RegExp(`let ${camel(name)} = Color\\(hexLight: 0x(\\w{6}), hexDark: 0x(\\w{6})`).exec(swift);
      expect(`${name} ${pair?.[theme === 'light' ? 1 : 2]}`).toBe(`${name} ${value.slice(1)}`);
    }
  });
});

describe('contrast of the dark palette (ADR-0079, WCAG 2.2)', () => {
  const dark = palette('dark');
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5]
      .map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const contrast = (a: string, b: string) => {
    const [high, low] = [luminance(dark[a]!), luminance(dark[b]!)].sort((x, y) => y - x);
    return (high! + 0.05) / (low! + 0.05);
  };
  const surfaces = ['bg-app', 'bg-surface', 'bg-subtle', 'bg-surface-raised'];
  const texts = ['text-primary', 'text-secondary', 'text-link'];
  const controls = ['border-control', 'border-focus', 'action-primary-bg', 'progress-fill'];
  const ownBackground = Object.keys(dark).filter((name) => name.endsWith('-fg') && dark[name.replace(/-fg$/, '-bg')]);

  it.each([
    ...texts.flatMap((text) => surfaces.map((surface) => [text, surface, 4.5] as const)),
    ...controls.flatMap((control) => surfaces.map((surface) => [control, surface, 3] as const)),
    ...ownBackground.map((name) => [name, name.replace(/-fg$/, '-bg'), 4.5] as const),
    ['text-on-brand', 'bg-brand', 4.5] as const,
    ['text-inverse', 'bg-inverse', 4.5] as const,
    ['progress-fill', 'progress-track', 3] as const,
  ])('%s on %s is at least %s:1', (front, back, minimum) => {
    expect(contrast(front, back)).toBeGreaterThanOrEqual(minimum);
  });
});
