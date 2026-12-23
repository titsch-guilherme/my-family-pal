---
id: ESP-DS-ProposalCard-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: ProposalCard
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/ProposalCard]
afeta: [app-android]
base: 9aeb986d8c6309b4
atualizado: 2026-12-12
---

# ProposalCard · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpProposalCard` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/ProposalCard/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/ProposalCard/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpProposalCard.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-proposal-card`: width 100% · max-width 88% · gap 12px · padding 16px · border 1.5px solid var(--mfp-module-assistente-fg) · border-radius 16px
- `.mfp-proposal-card__header`: gap 8px · margin 0 · font 700 12px/1.3 "DM Sans"
- `.mfp-proposal-card__title`: font 700 17px/1.3 "DM Sans" · margin 0
- `.mfp-proposal-card__subtitle`: margin 2px 0 0 · font 400 13px/1.4 "DM Sans"
- `.mfp-proposal-card__target`: gap 6px · padding 4px 10px 4px 4px · border-radius 999px · font 500 13px/1.3 "DM Sans"
- `.mfp-proposal-card__items`: margin 0 · padding 0
- `.mfp-proposal-card__item`: gap 2px 12px · padding 10px 0
- `.mfp-proposal-card__item-title`: font 500 15px/1.35 "DM Sans"
- `.mfp-proposal-card__item-detail`: font 400 13px/1.4 "DM Sans"
- `.mfp-proposal-card__lines`: margin 4px 0 0 · padding 0 0 0 12px · font 400 13px/1.5 "DM Sans"
- `.mfp-proposal-card__total`: gap 12px · margin 0 · padding-top 10px · font 700 14px/1.4 "DM Sans"
- `.mfp-proposal-card__notice`: margin 0 · padding 10px 12px · border-radius 12px · font 400 13px/1.45 "DM Sans"
- `.mfp-proposal-card__actions`: gap 8px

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
| Componente | `ProposalCard` | `13e998fd1685dcf7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do componente do design system |
