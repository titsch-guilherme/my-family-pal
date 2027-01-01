---
id: ESP-DS-RestTimer-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: RestTimer
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/RestTimer]
afeta: [app-android]
base: b55568684b887c16
atualizado: 2027-01-01
---

# RestTimer · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpRestTimer` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/RestTimer/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/RestTimer/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpRestTimer.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-rest-timer`: gap 12px · padding 16px · border-radius 20px 20px 0 0
- `.mfp-rest-timer__adjust`: min-width 64px · min-height 48px · padding 0 12px · border-radius 999px · border 1.5px solid currentColor · font 700 15px/1 "DM Sans"
- `.mfp-rest-timer__label`: margin 0 · font 600 12px/1.3 "DM Sans"
- `.mfp-rest-timer__time`: margin 0 · font 600 48px/1.05 "Fraunces", Georgia, "Times New Roman", serif
- `.mfp-rest-timer__next`: margin 2px 0 0 · font 400 13px/1.3 "DM Sans"
- `.mfp-rest-timer__track`: height 4px · border-radius 999px
- `.mfp-rest-timer__fill`: height 100% · width calc(.5 * 100%)
- `.mfp-rest-timer__actions`: gap 8px
- `.mfp-rest-timer__action`: gap 6px · min-height 48px · padding 0 16px · border 0 · border-radius 999px · font 700 14px/1.2 "DM Sans"

## 3. Quem depende

- **Telas:** Assistente, ExecucaoTreino, TecladoEFolhas.
- **RFs:** RF-APP-TELA-001, RF-APP-TELA-002, RF-IA-CARDAPIO-001, RF-IA-CONVERSA-001, RF-IA-CONVERSA-004, RF-IA-CONVERSA-005, RF-IA-CONVERSA-006, RF-IA-CONVERSA-008, RF-IA-CONVERSA-009, RF-IA-CONVERSA-010, RF-IA-CONVERSA-011, RF-IA-CONVERSA-012, RF-IA-CONVERSA-013, RF-IA-CONVERSA-014, RF-IA-CONVERSA-015, RF-IA-CONVERSA-016, RF-IA-CONVERSA-017, RF-IA-CONVERSA-018, RF-IA-LIMITES-001, RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-010, RF-IA-LIMITES-011, RF-IA-LIMITES-013, RF-IA-LIMITES-014, RF-IA-LIMITES-015, RF-IA-PLANOS-001, RF-IA-RECEITA-001, RF-IA-REGISTRO-001, RF-IA-TREINO-001, RF-IA-TREINO-002, RF-IA-TREINO-003, RF-IA-TREINO-004, RF-IA-TREINO-005, RF-IA-TREINO-006, RF-IA-TREINO-007, RF-IA-TREINO-008, RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-002, RF-SAU-EXECUCAO-003, RF-SAU-EXECUCAO-004, RF-SAU-EXECUCAO-005, RF-SAU-EXECUCAO-006, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-010, RF-SAU-EXECUCAO-011, RF-SAU-EXECUCAO-012, RF-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-016, RF-SAU-EXERCICIO-005. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `RestTimer` | `06d85409af4bef0c` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do componente do design system |
| 2026-12-16 | base alterada | Componente `RestTimer` (14d6d037→863e1849) |
| 2027-01-01 | base alterada | Componente `RestTimer` (863e1849→06d85409) |
