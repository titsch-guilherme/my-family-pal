---
id: ESP-DS-EnergySummary-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: EnergySummary
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/EnergySummary]
afeta: [app-android]
base: 2335f2e615bac721
atualizado: 2026-12-12
---

# EnergySummary · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpEnergySummary` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/EnergySummary/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/EnergySummary/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpEnergySummary.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-energy-summary`: gap 16px · padding 20px 16px · border-radius 20px
- `.mfp-energy-summary__top`: gap 12px
- `.mfp-energy-summary__side`: margin 0 · font 500 13px/1.3 "DM Sans"
- `.mfp-energy-summary__ring`: width 148px · border-radius 50%
- `.mfp-energy-summary__label`: margin 0 · font 600 12px/1.3 "DM Sans"
- `.mfp-energy-summary__value`: margin 0 · font 600 34px/1.05 "Fraunces", Georgia, "Times New Roman", serif
- `.mfp-energy-summary__goal`: margin 2px 0 0 · font 500 12px/1.3 "DM Sans"
- `.mfp-energy-summary__macros`: gap 8px · margin 0
- `.mfp-energy-summary__macro`: min-width 0 · padding 10px · border-radius 12px
- `.mfp-energy-summary__bar`: height 6px · border-radius 999px
- `.mfp-energy-summary__ring` (energy (max-width: 360px)): width 112px
- `.mfp-energy-summary__value` (energy (max-width: 360px)): font-size 26px
- `.mfp-energy-summary__macros` (energy (max-width: 360px)): gap 6px
- `.mfp-energy-summary__macro` (energy (max-width: 360px)): padding 8px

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
| Componente | `EnergySummary` | `78a26a322201cfa5` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do componente do design system |
