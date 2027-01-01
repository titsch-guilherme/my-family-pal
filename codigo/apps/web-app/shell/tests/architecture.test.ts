import path from 'node:path';
import { MODULE_IDS } from '@mfp/web-navigation';
import { describe, expect, it } from 'vitest';
import {
  checkManifests,
  checkPageMemory,
  checkSources,
  collectManifests,
  collectSources,
  extractImports,
  listModuleDirs,
} from '../../tooling/check-architecture.ts';
import { REMOTE_DEV_PORTS, containerName as toolingContainerName } from '../../tooling/web-app.mjs';
import { containerName } from '../src/remotes/container-name.ts';

const WEB_APP_DIR = path.resolve(import.meta.dirname, '../..');
const PACOTES_DIR = path.resolve(WEB_APP_DIR, '../../pacotes');

describe('web-app dependency rules (real code)', () => {
  it('no violation in shell, remotes and technical packages', () => {
    const files = collectSources(WEB_APP_DIR, PACOTES_DIR);
    expect(files.length).toBeGreaterThan(50);
    expect(checkSources(files)).toEqual([]);
  });

  it('R8: what the modules keep in memory goes away when the family is left (DIV-2772)', () => {
    expect(checkPageMemory(collectSources(WEB_APP_DIR, PACOTES_DIR))).toEqual([]);
  });

  it('no web-app package.json depends on a remote', () => {
    expect(checkManifests(collectManifests(WEB_APP_DIR))).toEqual([]);
  });

  it('modules/ folders, MODULE_IDS and dev ports match', () => {
    expect(listModuleDirs(WEB_APP_DIR)).toEqual([...MODULE_IDS].sort());
    expect(Object.keys(REMOTE_DEV_PORTS).sort()).toEqual([...MODULE_IDS].sort());
    for (const id of MODULE_IDS) expect(containerName(id)).toBe(toolingContainerName(id));
  });
});

describe('the checker detects violations', () => {
  const check = (filePath: string, content: string) => checkSources([{ path: filePath, content }]).map((v) => v.rule);

  it('extracts static, dynamic, re-export and side-effect imports', () => {
    const code = `import a from 'a';\nimport type { B } from "./b.ts";\nexport { c } from '../c.ts';\nimport './x.css';\nconst m = import('lazy');\n// import 'comentado';`;
    expect(extractImports(code).sort()).toEqual(['../c.ts', './b.ts', './x.css', 'a', 'lazy']);
  });

  it('R1: module importing another module', () => {
    expect(check('modules/menu/src/adapters/inbound/ui/Page.tsx', `import { x } from '@mfp/web-app-recipes';`)).toEqual(['R1']);
    expect(check('modules/menu/src/di/x.ts', `import { x } from '../../../recipes/src/domain/recipe.ts';`)).toEqual(['R1']);
  });

  it('R2: domain with React, adapter or fetch', () => {
    expect(check('modules/family/src/domain/m.ts', `import { useState } from 'react';`)).toEqual(['R2']);
    expect(check('modules/family/src/domain/m.ts', `import { x } from '../adapters/outbound/http.ts';`)).toEqual(['R2']);
    expect(check('modules/family/src/domain/m.ts', `export const f = () => fetch('/api');`)).toEqual(['R2']);
    expect(check('modules/family/src/domain/m.ts', `import type { X } from './other.ts';`)).toEqual([]);
  });

  it('R3/R4: application fora de domain e outbound importando UI', () => {
    expect(check('modules/family/src/application/u.ts', `import { useQuery } from '@tanstack/react-query';`)).toEqual(['R3']);
    expect(check('modules/family/src/application/u.ts', `import { x } from '../di/provider.tsx';`)).toEqual(['R3']);
    expect(check('modules/family/src/adapters/outbound/h.ts', `import { P } from '../inbound/ui/Page.tsx';`)).toEqual(['R4']);
  });

  it('R8: a new module that keeps something in memory without dropping it', () => {
    const keeps = (content: string, other = '') =>
      checkPageMemory([{ path: 'modules/new/src/adapters/inbound/ui/draft.ts', content }, { path: 'modules/new/src/di/deps.ts', content: other }], {}).map((v) => v.rule);
    const forget = 'export const forgetDraft = (): void => {\n  kept = null;\n};\n';
    expect(keeps('let kept: string | null = null;')).toEqual(['R8']);
    expect(keeps('const memory = new Map<string, string>();')).toEqual(['R8']);
    expect(keeps('const list: string[] = [];')).toEqual(['R8']);
    expect(keeps('const byName = new Map<string, () => void>();')).toEqual(['R8']);
    expect(keeps('const saved = new WeakMap<QueryClient, Goal>();')).toEqual(['R8']);
    expect(keeps('const seen = new WeakMap<Element, number>();')).toEqual([]);
    // What is registered drops something else.
    expect(keeps('let kept = 1;\nlet other = 1;\nonFamilyForgotten(() => void (other = 0));')).toEqual(['R8']);
    expect(keeps(`let kept: string | null = null;\n${forget}`)).toEqual(['R8']);
    expect(keeps(`let kept: string | null = null;\n${forget}`, 'onFamilyForgotten(forgetDraft);')).toEqual([]);
    expect(keeps('const memory = new Map<string, string>();\nonFamilyForgotten(() => memory.clear());')).toEqual([]);
    expect(keeps("const KINDS = new Set(['a']);\nfunction f() {\n  let x = 1;\n}")).toEqual([]);
  });

  it('R5/R6/R7: shell, pacotes e manifests', () => {
    expect(check('shell/src/app/App.tsx', `import m from '@mfp/web-app-family';`)).toEqual(['R5']);
    expect(check('pacotes/web-networking/src/x.ts', `import m from '@mfp/web-app-family';`)).toEqual(['R6']);
    expect(checkManifests([{ path: 'modules/menu/package.json', json: { name: 'm', dependencies: { '@mfp/web-app-recipes': '*' } } }])).toHaveLength(1);
  });
});
