import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkSources, collectSources, extractImports, listModuleDirs } from '../tooling/check-architecture.ts';

const APP_DIR = path.resolve(import.meta.dirname, '..');

describe('regras de dependência do web-admin-app (código real)', () => {
  it('nenhuma violação em src/app e src/modules', () => {
    const files = collectSources(APP_DIR);
    expect(files.length).toBeGreaterThan(20);
    expect(checkSources(files)).toEqual([]);
  });

  it('os módulos do backoffice são os do catálogo canônico', () => {
    expect(listModuleDirs(APP_DIR)).toEqual(['assistant-monitoring', 'catalog', 'users-families']);
  });
});

describe('o checador detecta violações', () => {
  const check = (filePath: string, content: string) => checkSources([{ path: filePath, content }]).map((v) => v.rule);
  const M = 'src/modules/users-families';

  it('extrai imports estáticos, dinâmicos, re-exports e side-effect', () => {
    const code = `import a from 'a';\nimport type { B } from "./b.ts";\nexport { c } from '../c.ts';\nimport './x.css';\nconst m = import('lazy');\n// import 'comentado';`;
    expect(extractImports(code).sort()).toEqual(['../c.ts', './b.ts', './x.css', 'a', 'lazy']);
  });

  it('R1: módulo importando outro módulo ou o app', () => {
    expect(check(`${M}/di/x.ts`, `import { x } from '../../catalog/domain/catalog-overview.ts';`)).toEqual(['R1']);
    expect(check(`${M}/adapters/inbound/ui/P.tsx`, `import { x } from '../../../../../app/App.tsx';`)).toEqual(['R1']);
  });

  it('R2: domain com React, adapter ou fetch', () => {
    expect(check(`${M}/domain/m.ts`, `import { useState } from 'react';`)).toEqual(['R2']);
    expect(check(`${M}/domain/m.ts`, `import { x } from '../adapters/outbound/http.ts';`)).toEqual(['R2']);
    expect(check(`${M}/domain/m.ts`, `export const f = () => fetch('/api');`)).toEqual(['R2']);
    expect(check(`${M}/domain/m.ts`, `import type { X } from './other.ts';`)).toEqual([]);
  });

  it('R3/R4: application fora de domain e outbound importando UI', () => {
    expect(check(`${M}/application/u.ts`, `import { useQuery } from '@tanstack/react-query';`)).toEqual(['R3']);
    expect(check(`${M}/application/u.ts`, `import { x } from '../di/provider.tsx';`)).toEqual(['R3']);
    expect(check(`${M}/adapters/outbound/h.ts`, `import { P } from '../inbound/ui/Page.tsx';`)).toEqual(['R4']);
  });

  it('R5: app só importa o index público do módulo', () => {
    expect(check('src/app/x.ts', `import { m } from '../modules/catalog/index.ts';`)).toEqual([]);
    expect(check('src/app/x.ts', `import { m } from '../modules/catalog/domain/catalog-overview.ts';`)).toEqual(['R5']);
  });
});
