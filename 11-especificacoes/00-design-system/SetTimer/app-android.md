---
id: ESP-DS-SetTimer-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: SetTimer
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/SetTimer]
afeta: [app-android]
base: 31514ce9f45667ff
atualizado: 2026-12-24
---

# SetTimer · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpSetTimer` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/SetTimer/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/SetTimer/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpSetTimer.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-set-timer`: gap 8px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px 20px 0 0
- `.mfp-set-timer__label`: margin 0 · font 600 12px/1.3 "DM Sans"
- `.mfp-set-timer__time`: margin 0 · font 600 72px/1 "Fraunces", Georgia, "Times New Roman", serif
- `.mfp-set-timer__meta`: margin 0 · font 500 14px/1.35 "DM Sans"
- `.mfp-set-timer__track`: height 8px · margin-top 4px · border-radius 999px
- `.mfp-set-timer__fill`: height 100% · width calc(.5 * 100%) · border-radius inherit
- `.mfp-set-timer__actions`: gap 8px
- `.mfp-set-timer__action`: gap 6px · min-height 48px · padding 0 16px · border 0 · border-radius 999px · font 700 14px/1.2 "DM Sans"

## 3. Quem depende

- **Telas:** ExecucaoTreino.
- **RFs:** RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-002, RF-SAU-EXECUCAO-003, RF-SAU-EXECUCAO-004, RF-SAU-EXECUCAO-005, RF-SAU-EXECUCAO-006, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-010, RF-SAU-EXECUCAO-011, RF-SAU-EXECUCAO-012, RF-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-016, RF-SAU-EXERCICIO-005. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `SetTimer` | `d827be00628b4d1f` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do componente do design system |
