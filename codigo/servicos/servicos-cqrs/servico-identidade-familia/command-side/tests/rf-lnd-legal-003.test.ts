// RF-LND-LEGAL-003 on the service: the version recorded at acceptance is the one the landing publishes.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import LEGAL from '@mfp/contracts/legal/legal-versions.json' with { type: 'json' };
import { DEFAULT_TERMS_VERSION, loadConfig } from '../src/main/config.ts';

const APPS = join(import.meta.dirname, '..', '..', '..', '..', '..', 'apps');
const nativeConstant = (relative: string, pattern: RegExp) => pattern.exec(readFileSync(join(APPS, relative), 'utf8'))?.[1];

describe('RF-LND-LEGAL-003', () => {
  it('[RF-LND-LEGAL-003] Versão visível: each text has a version and an effective date', () => {
    for (const doc of [LEGAL.privacy, LEGAL.terms]) {
      expect(doc.version).toMatch(/^\d+\.\d+$/);
      expect(doc.effective).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('[RF-LND-LEGAL-003] Mesma versão nos canais: the service requires the version the landing publishes', () => {
    expect(LEGAL.acceptanceVersion).toBe(`terms-${LEGAL.terms.version}+privacy-${LEGAL.privacy.version}`);
    expect(DEFAULT_TERMS_VERSION).toBe(LEGAL.acceptanceVersion);
    expect(loadConfig({ SERVICE_ENV: 'test' }).termsVersion).toBe(LEGAL.acceptanceVersion);
    const kotlin = /CURRENT_TERMS_VERSION = "([^"]+)"/;
    const swift = /currentTermsVersion = "([^"]+)"/;
    expect(nativeConstant('app-android/feature/account/src/main/kotlin/com/myfamilypal/feature/account/domain/Account.kt', kotlin)).toBe(LEGAL.acceptanceVersion);
    expect(nativeConstant('app-android/feature/family/src/main/kotlin/com/myfamilypal/feature/family/domain/Family.kt', kotlin)).toBe(LEGAL.acceptanceVersion);
    expect(nativeConstant('app-ios/Packages/Features/Account/Sources/MFPFeatureAccount/Domain/Account.swift', swift)).toBe(LEGAL.acceptanceVersion);
    expect(nativeConstant('app-ios/Packages/Features/Family/Sources/MFPFeatureFamily/Domain/Family.swift', swift)).toBe(LEGAL.acceptanceVersion);
  });

  // C03 Resumo das mudanças: N/A on the service; the landing page shows the summary (landing-page tests).
});
