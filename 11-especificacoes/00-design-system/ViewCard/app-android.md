---
id: ESP-DS-ViewCard-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: ViewCard
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/ViewCard]
afeta: [app-android]
base: 6be461a0a025df3c
atualizado: 2026-12-13
---

# ViewCard · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpViewCard` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/ViewCard/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/ViewCard/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpViewCard.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-view-card`: width 100% · max-width 88% · gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- `.mfp-view-card__header`: gap 8px · margin 0 · font 700 12px/1.3 "DM Sans"
- `.mfp-view-card__title`: margin 0 · font 700 17px/1.3 "DM Sans"
- `.mfp-view-card__subtitle`: margin 2px 0 0 · font 400 13px/1.4 "DM Sans"
- `.mfp-view-card__target`: gap 8px · margin 0 · padding 6px 10px · border-radius 12px · font 700 13px/1.3 "DM Sans"
- `.mfp-view-card__energy`: gap 12px
- `.mfp-view-card__ring`: width 56px · border-radius 50%
- `.mfp-view-card__energy-text`: margin 0 · font 500 14px/1.3 "DM Sans"
- `.mfp-view-card__macros`: gap 8px · margin 0
- `.mfp-view-card__macro`: min-width 0
- `.mfp-view-card__bar`: height 6px · border-radius 999px
- `.mfp-view-card__rows`: margin 0 · padding 0
- `.mfp-view-card__row`: gap 12px · padding 8px 0
- `.mfp-view-card__row-text`: min-width 0
- `.mfp-view-card__row-title`: font 600 14px/1.35 "DM Sans"
- `.mfp-view-card__row-detail`: font 400 13px/1.35 "DM Sans"
- `.mfp-view-card__row-trailing`: font 600 14px/1.3 "DM Sans"
- `.mfp-view-card__label`: margin 0 · font 700 14px/1.3 "DM Sans"
- `.mfp-view-card__tags`: gap 6px · margin 0
- `.mfp-view-card__steps`: margin 0 · padding-left 22px · gap 8px · font 400 15px/1.45 "DM Sans"
- `.mfp-view-card__empty`: margin 0 · padding 16px · border-radius 12px · font 400 14px/1.4 "DM Sans"
- `.mfp-view-card__spark`: height 88px
- `.mfp-view-card__spark-dot`: width 10px · height 10px · margin -5px 0 0 -5px · border-radius 50%
- `.mfp-view-card__actions`: gap 8px
- `.mfp-view-card` (min-width: 600px): max-width 520px
- `.mfp-view-card--day-summary`: min-width min(100%, 300px)
- `.mfp-view-card--week-menu`: min-width min(100%, 300px)

## 3. Quem depende

- **Telas:** Assistente.
- **RFs:** RF-IA-CARDAPIO-001, RF-IA-CONVERSA-001, RF-IA-CONVERSA-004, RF-IA-CONVERSA-005, RF-IA-CONVERSA-006, RF-IA-CONVERSA-008, RF-IA-CONVERSA-009, RF-IA-CONVERSA-010, RF-IA-CONVERSA-011, RF-IA-CONVERSA-012, RF-IA-CONVERSA-013, RF-IA-CONVERSA-014, RF-IA-CONVERSA-015, RF-IA-CONVERSA-016, RF-IA-CONVERSA-017, RF-IA-CONVERSA-018, RF-IA-LIMITES-001, RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-010, RF-IA-LIMITES-011, RF-IA-LIMITES-013, RF-IA-LIMITES-014, RF-IA-LIMITES-015, RF-IA-PLANOS-001, RF-IA-RECEITA-001, RF-IA-REGISTRO-001, RF-IA-TREINO-001, RF-IA-TREINO-002, RF-IA-TREINO-003, RF-IA-TREINO-004, RF-IA-TREINO-005, RF-IA-TREINO-006, RF-IA-TREINO-007, RF-IA-TREINO-008. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `ViewCard` | `afaced133da0ed21` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do componente do design system |
