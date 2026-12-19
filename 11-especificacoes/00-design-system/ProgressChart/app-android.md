---
id: ESP-DS-ProgressChart-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: ProgressChart
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/ProgressChart]
afeta: [app-android]
base: 187c45cb27013fc2
atualizado: 2026-12-11
---

# ProgressChart · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpProgressChart` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/ProgressChart/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/ProgressChart/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpProgressChart.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-progress-chart`: margin 0
- `.mfp-progress-chart__head`: gap 8px · margin-bottom 8px
- `.mfp-progress-chart__title`: margin 0 · font 700 15px/1.3 "DM Sans"
- `.mfp-progress-chart__frame`: column-gap 8px
- `.mfp-progress-chart__y`: height 180px · font 400 11px/1 "DM Sans"
- `.mfp-progress-chart__plot`: height 180px
- `.mfp-progress-chart__point`: width 8px · height 8px · margin -4px 0 0 -4px · border-radius 50%
- `.mfp-progress-chart__point--last`: width 12px · height 12px · margin -6px 0 0 -6px
- `.mfp-progress-chart__hit`: width 44px · height 44px · margin -22px 0 0 -22px · border 0 · padding 0 · border-radius 50%
- `.mfp-progress-chart__target-label`: padding 0 4px · border-radius 8px · font 600 12px/1.3 "DM Sans"
- `.mfp-progress-chart__tooltip`: padding 6px 10px · border-radius 12px · font 400 12px/1.35 "DM Sans"
- `.mfp-progress-chart__x`: margin 4px 0 0 · padding-left 0 · font 400 11px/1.2 "DM Sans"
- `.mfp-progress-chart__table`: width 100% · font 400 14px/1.3 "DM Sans"

## 3. Quem depende

- **Telas:** Progresso.
- **RFs:** RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-007, RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-002, RF-SAU-PROGRESSO-003, RF-SAU-PROGRESSO-004, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006, RF-SAU-PROGRESSO-009. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `ProgressChart` | `ef28c8f9dbbe13b6` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do componente do design system |
