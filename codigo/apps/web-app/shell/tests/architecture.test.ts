import path from 'node:path';
import { MODULE_IDS } from '@mfp/web-navigation';
import { describe, expect, it } from 'vitest';
import {
  checkManifests,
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

describe('regras de dependência do web-app (código real)', () => {
  it('nenhuma violação em shell, remotes e pacotes técnicos', () => {
    const files = collectSources(WEB_APP_DIR, PACOTES_DIR);
    expect(files.length).toBeGreaterThan(50);
    expect(checkSources(files)).toEqual([]);
  });

  it('nenhum package.json do web-app depende de remote', () => {
    expect(checkManifests(collectManifests(WEB_APP_DIR))).toEqual([]);
  });

  it('pastas de modules/, MODULE_IDS e portas de dev coincidem', () => {
    expect(listModuleDirs(WEB_APP_DIR)).toEqual([...MODULE_IDS].sort());
    expect(Object.keys(REMOTE_DEV_PORTS).sort()).toEqual([...MODULE_IDS].sort());
    for (const id of MODULE_IDS) expect(containerName(id)).toBe(toolingContainerName(id));
  });
});

describe('o checador detecta violações', () => {
  const check = (filePath: string, content: string) => checkSources([{ path: filePath, content }]).map((v) => v.rule);

  it('extrai imports estáticos, dinâmicos, re-exports e side-effect', () => {
    const code = `import a from 'a';\nimport type { B } from "./b.ts";\nexport { c } from '../c.ts';\nimport './x.css';\nconst m = import('lazy');\n// import 'comentado';`;
    expect(extractImports(code).sort()).toEqual(['../c.ts', './b.ts', './x.css', 'a', 'lazy']);
  });

  it('R1: módulo importando outro módulo', () => {
    expect(check('modules/menu/src/adapters/inbound/ui/Page.tsx', `import { x } from '@mfp/web-app-recipes';`)).toEqual(['R1']);
    expect(check('modules/menu/src/di/x.ts', `import { x } from '../../../recipes/src/domain/recipe.ts';`)).toEqual(['R1']);
  });

  it('R2: domain com React, adapter ou fetch', () => {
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

  it('R5/R6/R7: shell, pacotes e manifests', () => {
    expect(check('shell/src/app/App.tsx', `import m from '@mfp/web-app-family';`)).toEqual(['R5']);
    expect(check('pacotes/web-networking/src/x.ts', `import m from '@mfp/web-app-family';`)).toEqual(['R6']);
    expect(checkManifests([{ path: 'modules/menu/package.json', json: { name: 'm', dependencies: { '@mfp/web-app-recipes': '*' } } }])).toHaveLength(1);
  });
});
