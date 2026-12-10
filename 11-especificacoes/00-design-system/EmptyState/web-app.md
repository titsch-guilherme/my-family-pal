---
id: ESP-DS-EmptyState-web-app
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: EmptyState
componente: web-app
deriva_de: [05-design/design-system/componentes/3-aprovado/EmptyState]
afeta: [web-app]
base: a5a47fe3a08e611b
atualizado: 2026-12-10
---

# EmptyState · web-app

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | ⚠️ | `codigo/pacotes/ui-web/src/components.tsx`: confira contra o README aprovado e complete variantes e estados |

## 2. O que implementar

- **Alvo:** `EmptyState` exportado por `@mfp/ui` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/EmptyState/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/EmptyState/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/pacotes/ui-web/src/components.tsx`.

## 3. Quem depende

- **Telas:** AceitarConvite, ConviteWeb, FamiliaAdaptativa, InicioDependente.
- **RFs:** RF-IDF-CONVITE-004, RF-IDF-CONVITE-009, RF-IDF-CONVITE-010, RF-IDF-CONVITE-011, RF-IDF-CONVITE-012, RF-IDF-CONVITE-013, RF-IDF-CONVITE-014, RF-IDF-FAMILIA-002, RF-IDF-MEMBRO-005. As specs de tela desses RFs em `web-app` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade e componente (Vitest + Testing Library) em `tests/`).
- `pnpm --filter "./apps/web-app/**" typecheck test lint` (em `codigo/`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `EmptyState` | `e81b481a75b072a7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
`EmptyState` em `components.tsx` sobre `.mfp-empty-state`: ilustração com tons de módulo/sucesso/erro, título, corpo e ações; usado nos erros de tela de família e conta.
Falta: teste visual no PR.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → em implementação |  |
