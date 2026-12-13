---
id: ESP-DS-EmptyState-app-android
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: EmptyState
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/EmptyState]
afeta: [app-android]
base: a5a47fe3a08e611b
atualizado: 2026-12-10
---

# EmptyState · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpEmptyState` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/EmptyState/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/EmptyState/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpEmptyState.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-empty-state`: gap 12px · max-width 400px · margin 0 auto · padding 32px 24px
- `.mfp-empty-state__illustration`: width 96px · height 96px · border-radius 999px
- `.mfp-empty-state__title`: font 600 20px/1.25 "Fraunces", Georgia, "Times New Roman", serif · margin 8px 0 0
- `.mfp-empty-state__body`: font 400 15px/1.5 "DM Sans" · margin 0
- `.mfp-empty-state__actions`: gap 8px · width 100% · max-width 320px · margin-top 8px

## 3. Quem depende

- **Telas:** AceitarConvite, AcoesDoAssistente, Assistente, ConviteWeb, FamiliaAdaptativa, HistoricoConversas, InicioDependente.
- **RFs:** RF-IA-CARDAPIO-001, RF-IA-CONVERSA-001, RF-IA-CONVERSA-004, RF-IA-CONVERSA-005, RF-IA-CONVERSA-006, RF-IA-CONVERSA-008, RF-IA-CONVERSA-009, RF-IA-CONVERSA-010, RF-IA-CONVERSA-011, RF-IA-CONVERSA-012, RF-IA-CONVERSA-013, RF-IA-LIMITES-001, RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-008, RF-IA-LIMITES-010, RF-IA-LIMITES-011, RF-IA-LIMITES-013, RF-IA-LIMITES-014, RF-IA-PLANOS-001, RF-IA-RECEITA-001, RF-IA-REGISTRO-001, RF-IDF-CONVITE-004, RF-IDF-CONVITE-009, RF-IDF-CONVITE-010, RF-IDF-CONVITE-011, RF-IDF-CONVITE-012, RF-IDF-CONVITE-013, RF-IDF-CONVITE-014, RF-IDF-FAMILIA-002, RF-IDF-MEMBRO-005. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `EmptyState` | `e81b481a75b072a7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
`MfpEmptyState` em `MfpFeedback.kt`: ilustração de 96 dp com ícone de 40 dp no par do módulo (`module`) ou do tom, título em Fraunces (`headlineSmall`), corpo de 15 sp e ações empilhadas até 320 dp.
Falta: teste de UI instrumentado.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → em implementação |  |
