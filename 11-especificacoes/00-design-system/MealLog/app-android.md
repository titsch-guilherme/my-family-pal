---
id: ESP-DS-MealLog-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: MealLog
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/MealLog]
afeta: [app-android]
base: b0a954057bc30b7d
atualizado: 2026-12-27
---

# MealLog · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpMealLog` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/MealLog/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/MealLog/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpMealLog.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-meal-log`: border 1px solid var(--mfp-border-default) · border-radius 16px
- `.mfp-meal-log__head`: gap 2px 12px · padding 16px
- `.mfp-meal-log__name`: margin 0 · font 700 17px/1.3 "DM Sans"
- `.mfp-meal-log__range`: margin 0 · font 400 13px/1.35 "DM Sans"
- `.mfp-meal-log__total`: font 600 17px/1.2 "DM Sans"
- `.mfp-meal-log__status`: width fit-content · margin-top 4px · padding 2px 8px · border-radius 999px · font 600 12px/1.3 "DM Sans"
- `.mfp-meal-log__items`: margin 0 · padding 0
- `.mfp-meal-log__item`: gap 0 12px · min-height 52px · padding 8px 16px
- `.mfp-meal-log__item-name`: font 500 15px/1.3 "DM Sans"
- `.mfp-meal-log__item-meta`: font 400 13px/1.3 "DM Sans"
- `.mfp-meal-log__item-kcal`: font 500 14px/1.2 "DM Sans"
- `.mfp-meal-log__ingredients`: margin 0 16px 10px · padding 0 0 0 12px
- `.mfp-meal-log__ingredient`: gap 0 8px · padding 3px 0 · font 400 13px/1.35 "DM Sans"
- `.mfp-meal-log__more`: min-height 44px · margin-bottom -10px · padding 0 · border 0 · font 600 13px/1.3 "DM Sans"
- `.mfp-meal-log__planned`: gap 12px · padding 10px 16px · font 400 13px/1.35 "DM Sans"
- `.mfp-meal-log__actions`: gap 8px · padding 8px 12px

## 3. Quem depende

- **Telas:** Diario.
- **RFs:** RF-ALI-COMPRAS-008, RF-ALI-DIARIO-001, RF-ALI-DIARIO-002, RF-ALI-DIARIO-006, RF-ALI-DIARIO-008, RF-ALI-DIARIO-010, RF-ALI-DIARIO-011, RF-ALI-DIARIO-012, RF-ALI-DIARIO-013, RF-ALI-DIARIO-014, RF-ALI-DIARIO-015, RF-ALI-DIARIO-016, RF-ALI-DIARIO-018, RF-ALI-DIARIO-019, RF-ALI-DIARIO-020, RF-ALI-RESTRICAO-005. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `MealLog` | `79c4e265749b3e59` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do componente do design system |
| 2026-12-27 | base alterada | Componente `MealLog` (576660c6→79c4e265) |
