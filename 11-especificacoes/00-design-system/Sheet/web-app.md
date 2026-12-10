---
id: ESP-DS-Sheet-web-app
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: Sheet
componente: web-app
deriva_de: [05-design/design-system/componentes/3-aprovado/Sheet]
afeta: [web-app]
base: 80a2c68f5b9b22dd
atualizado: 2026-12-10
---

# Sheet · web-app

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `Sheet` exportado por `@mfp/ui` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Sheet/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Sheet/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/pacotes/ui-web/src/components.tsx`.

## 3. Quem depende

- **Telas:** AceitarConvite, Compartilhar, CriarFamilia, Dependente, Familia, MembroPendente, PerfilAdulto.
- **RFs:** RF-IDF-AUTH-005, RF-IDF-AUTH-008, RF-IDF-AUTH-010, RF-IDF-CONVITE-002, RF-IDF-CONVITE-003, RF-IDF-CONVITE-004, RF-IDF-CONVITE-005, RF-IDF-CONVITE-006, RF-IDF-CONVITE-007, RF-IDF-CONVITE-008, RF-IDF-CONVITE-009, RF-IDF-CONVITE-010, RF-IDF-CONVITE-011, RF-IDF-CONVITE-012, RF-IDF-CONVITE-013, RF-IDF-CONVITE-014, RF-IDF-CONVITE-015, RF-IDF-FAMILIA-001, RF-IDF-FAMILIA-002, RF-IDF-FAMILIA-003, RF-IDF-FAMILIA-004, RF-IDF-FAMILIA-005, RF-IDF-FAMILIA-006, RF-IDF-FAMILIA-007, RF-IDF-FAMILIA-008, RF-IDF-MEMBRO-001, RF-IDF-MEMBRO-002, RF-IDF-MEMBRO-003, RF-IDF-MEMBRO-004, RF-IDF-MEMBRO-006, RF-IDF-MEMBRO-007, RF-IDF-MEMBRO-008, RF-IDF-MEMBRO-009, RF-IDF-MEMBRO-010. As specs de tela desses RFs em `web-app` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade e componente (Vitest + Testing Library) em `tests/`).
- `pnpm --filter "./apps/web-app/**" typecheck test lint` (em `codigo/`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Sheet` | `893ee580fec3df97` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
`Sheet` (inferior e lateral, alça, foco preso, `Esc`, véu) e `Dialog` (simples e reforçado) em `overlays.tsx` sobre `.mfp-sheet` e `.mfp-dialog`; usados nas confirmações de família.
Falta: teste visual no PR.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → em implementação |  |
