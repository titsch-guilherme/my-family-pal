---
id: ESP-DS-DataTable-web-app
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: DataTable
componente: web-app
deriva_de: [05-design/design-system/componentes/3-aprovado/DataTable]
afeta: [web-app]
base: 4723baf6f9ab4c8c
atualizado: 2026-12-23
---

# DataTable · web-app

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `DataTable` exportado por `@mfp/ui` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/DataTable/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/DataTable/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/pacotes/ui-web/src/components.tsx`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-data-table`: width 100% · border 1px solid var(--mfp-border-default) · border-radius 16px · font 400 14px/1.45 "DM Sans"
- `.mfp-data-table__wrap`: width 100%
- `.mfp-data-table__footer`: gap 12px · padding 8px 0 · font 500 12px/1.3 "DM Sans"

## 3. Quem depende

- **Telas:** Busca, Catalogo, FichaFamilia, FichaUsuario, Lotes, MinhaConta, Operadores, Trilha, UsoDoAssistente.
- **RFs:** RF-BKO-ACAO-001, RF-BKO-ACAO-002, RF-BKO-ACAO-003, RF-BKO-ACAO-004, RF-BKO-ACAO-005, RF-BKO-ACAO-006, RF-BKO-ACAO-007, RF-BKO-ACAO-008, RF-BKO-ACAO-009, RF-BKO-ACESSO-003, RF-BKO-ACESSO-004, RF-BKO-ACESSO-006, RF-BKO-ACESSO-007, RF-BKO-ACESSO-008, RF-BKO-AUDIT-001, RF-BKO-AUDIT-002, RF-BKO-AUDIT-003, RF-BKO-CATBASE-001, RF-BKO-CATBASE-002, RF-BKO-CATBASE-003, RF-BKO-CATBASE-004, RF-BKO-CATBASE-005, RF-BKO-CATBASE-006, RF-BKO-CATBASE-007, RF-BKO-CATBASE-008, RF-BKO-MCP-007, RF-BKO-MCPMEM-001, RF-BKO-MCPMEM-002, RF-BKO-MCPMEM-003, RF-BKO-USOIA-001, RF-BKO-USOIA-002, RF-BKO-USOIA-003, RF-BKO-USOIA-004, RF-BKO-USOIA-005, RF-BKO-USOIA-006, RF-BKO-USOIA-007, RF-BKO-USOIA-008, RF-BKO-VISAO-001, RF-BKO-VISAO-002, RF-BKO-VISAO-003, RF-BKO-VISAO-004, RF-BKO-VISAO-005, RF-BKO-VISAO-006. As specs de tela desses RFs em `web-app` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade e componente (Vitest + Testing Library) em `tests/`).
- `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `DataTable` | `37cd167958beaa19` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do componente do design system |
