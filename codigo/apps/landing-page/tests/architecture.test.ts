import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkHtml, checkSources, collectSources, extractImports, listModuleDirs } from '../scripts/check-architecture.ts';

const APP_DIR = path.resolve(import.meta.dirname, '..');

describe('landing-page dependency rules (real code)', () => {
  it('no violation in src/', () => {
    const files = collectSources(APP_DIR);
    expect(files.length).toBeGreaterThan(15);
    expect(checkSources(files)).toEqual([]);
  });

  it('the modules are exactly those of the catalog (consent, invite-fallback, marketing, waitlist)', () => {
    expect(listModuleDirs(APP_DIR)).toEqual(['consent', 'invite-fallback', 'marketing', 'waitlist']);
  });

  it('index.html without third-party scripts', () => {
    expect(checkHtml(readFileSync(path.join(APP_DIR, 'index.html'), 'utf8'))).toEqual([]);
  });
});

describe('the checker detects violations', () => {
  const check = (filePath: string, content: string) => checkSources([{ path: filePath, content }]).map((v) => v.rule);

  it('extracts static, dynamic and re-export imports', () => {
    const code = `import a from 'a';\nimport type { B } from "./b.ts";\nexport { c } from '../c.ts';\nimport './x.css';\nconst m = import('lazy');\n// import 'comentado';`;
    expect(extractImports(code).sort()).toEqual(['../c.ts', './b.ts', './x.css', 'a', 'lazy']);
  });

  it('L1/L5: module importing another module or app/', () => {
    expect(check('src/modules/marketing/adapters/inbound/ui/P.tsx', `import { x } from '../../../../invite-fallback/index.ts';`)).toEqual(['L1']);
    expect(check('src/modules/marketing/di/x.ts', `import { x } from '../../../app/pages.tsx';`)).toEqual(['L5']);
  });

  it('L2: domain with React, adapter or fetch', () => {
    expect(check('src/modules/invite-fallback/domain/m.ts', `import { useState } from 'react';`)).toEqual(['L2']);
    expect(check('src/modules/invite-fallback/domain/m.ts', `import { x } from '../adapters/outbound/h.ts';`)).toEqual(['L2']);
    expect(check('src/modules/invite-fallback/domain/m.ts', `export const f = () => fetch('/api');`)).toEqual(['L2']);
    expect(check('src/modules/invite-fallback/domain/m.ts', `import type { X } from './other.ts';`)).toEqual([]);
  });

  it('L3/L4: application fora de domain e outbound importando UI/DI', () => {
    expect(check('src/modules/invite-fallback/application/u.ts', `import { x } from '@mfp/web-networking';`)).toEqual(['L3']);
    expect(check('src/modules/invite-fallback/application/u.ts', `import { x } from '../di/c.tsx';`)).toEqual(['L3']);
    expect(check('src/modules/invite-fallback/adapters/outbound/h.ts', `import { P } from '../inbound/ui/Page.tsx';`)).toEqual(['L4']);
  });

  it('L6/L7/L8: marketing with networking, session and analytics', () => {
    expect(check('src/modules/marketing/adapters/inbound/ui/p.tsx', `import { query } from '@mfp/web-networking';`)).toEqual(['L6']);
    expect(check('src/app/x.ts', `import { s } from '@mfp/web-auth/react';`)).toEqual(['L7']);
    expect(check('src/app/x.ts', `import mixpanel from 'mixpanel-browser';`)).toEqual(['L8']);
    expect(checkHtml(`<script src="https://cdn.example.com/a.js"></script>`)).toHaveLength(1);
  });
});
