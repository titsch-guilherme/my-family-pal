import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DESTINATIONS } from '../../pacotes/web-navigation/src/destinations.ts';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';

const source = (path: string) => readFileSync(join(import.meta.dirname, '../../apps', path), 'utf8');
const missing = (shown: readonly string[]) => DESTINATIONS.map((d) => d.id).filter((id) => !shown.includes(id));
const onAndroid = (env: string) =>
  [...source(`app-android/app/src/${env}/kotlin/com/myfamilypal/app/di/VariantDestinations.kt`).matchAll(/MfpDestination\.([A-Z]\w+)/g)].map(([, name = '']) => name.toLowerCase());
const onIphone = [...(/LiveDestinations \{[^[]*\[Tab\] = \[([^\]]*)\]/.exec(source('app-ios/Packages/Core/Sources/MFPNavigation/Destinations.swift'))?.[1] ?? '').matchAll(/\.(\w+)/g)].map(([, name = '']) => name);

describe('destinations the native apps do not show (DEC-1268)', () => {
  it.each([dev, prod])('$name says the ones of its two apps', ({ name, nativeApps }) => {
    expect(nativeApps.android.missingDestinations).toEqual(missing(onAndroid(name)));
    expect(onIphone).toContain('home');
    expect(nativeApps.ios.missingDestinations).toEqual(missing(onIphone));
  });
});
