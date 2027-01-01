---
id: ESP-DS-MacroSplit-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: MacroSplit
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/MacroSplit]
afeta: [app-android]
base: 7e938065086430d8
atualizado: 2026-12-12
---

# MacroSplit · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpMacroSplit` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/MacroSplit/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/MacroSplit/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpMacroSplit.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-macro-split`: gap 16px
- `.mfp-macro-split__donut`: width 96px · border-radius 50%
- `.mfp-macro-split__legend`: margin 0 · gap 6px 12px · font 500 14px/1.3 "DM Sans"

## 3. Quem depende

- **Telas:** AdicionarAlimento, Alimentos, Diario, MetaNutricional, Receitas.
- **RFs:** RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-002, RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-005, RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-008, RF-ALI-ALIMENTO-009, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-016, RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-ALIMENTO-020, RF-ALI-ALIMENTO-021, RF-ALI-ALIMENTO-022, RF-ALI-CARDAPIO-016, RF-ALI-CARDAPIO-021, RF-ALI-COMPRAS-008, RF-ALI-DIARIO-001, RF-ALI-DIARIO-002, RF-ALI-DIARIO-003, RF-ALI-DIARIO-004, RF-ALI-DIARIO-005, RF-ALI-DIARIO-006, RF-ALI-DIARIO-007, RF-ALI-DIARIO-008, RF-ALI-DIARIO-009, RF-ALI-DIARIO-010, RF-ALI-DIARIO-011, RF-ALI-DIARIO-012, RF-ALI-DIARIO-013, RF-ALI-DIARIO-014, RF-ALI-DIARIO-015, RF-ALI-DIARIO-016, RF-ALI-DIARIO-017, RF-ALI-DIARIO-018, RF-ALI-DIARIO-019, RF-ALI-DIARIO-020, RF-ALI-DIARIO-021, RF-ALI-MACRO-001, RF-ALI-MACRO-002, RF-ALI-MACRO-003, RF-ALI-MACRO-004, RF-ALI-MACRO-005, RF-ALI-MACRO-006, RF-ALI-MACRO-007, RF-ALI-MACRO-008, RF-ALI-MACRO-009, RF-ALI-MACRO-010, RF-ALI-MACRO-011, RF-ALI-MACRO-012, RF-ALI-MACRO-013, RF-ALI-RECEITA-001, RF-ALI-RECEITA-002, RF-ALI-RECEITA-003, RF-ALI-RECEITA-004, RF-ALI-RECEITA-005, RF-ALI-RECEITA-008, RF-ALI-RECEITA-009, RF-ALI-RECEITA-010, RF-ALI-RECEITA-012, RF-ALI-RECEITA-013, RF-ALI-RESTRICAO-004, RF-ALI-RESTRICAO-005, RF-ALI-RESTRICAO-006. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `MacroSplit` | `86205948271f3231` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do componente do design system |
