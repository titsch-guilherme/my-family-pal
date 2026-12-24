---
id: ESP-DS-SetRow-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: SetRow
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/SetRow]
afeta: [app-android]
base: 395b5e4da65f0580
atualizado: 2026-12-16
---

# SetRow · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpSetRow` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/SetRow/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/SetRow/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpSetRow.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-set-row`: column-gap 8px · padding-inline 16px
- `.mfp-set-row`: min-height 56px · font 500 20px/1.2 "DM Sans"
- `.mfp-set-row__index`: font 700 15px/1 "DM Sans"
- `.mfp-set-row__value`: gap 2px · min-width 0
- `.mfp-set-row__hint`: font 400 12px/1.2 "DM Sans"
- `.mfp-set-row__input`: width 100% · max-width 96px · min-height 40px · padding 0 8px · border 1.5px solid var(--mfp-border-control) · border-radius 8px · font 600 20px/1 "DM Sans"
- `.mfp-set-row__check`: width 44px · height 44px · border-radius 999px · border 1.5px solid var(--mfp-border-strong)
- `.mfp-set-row__record`: gap 4px · width fit-content · padding 2px 8px · border-radius 999px · font 700 11px/1.3 "DM Sans"

## 3. Quem depende

- **Telas:** ExecucaoTreino, TecladoEFolhas, TreinosPlano.
- **RFs:** RF-APP-TELA-001, RF-APP-TELA-002, RF-SAU-EXECUCAO-001, RF-SAU-EXECUCAO-002, RF-SAU-EXECUCAO-003, RF-SAU-EXECUCAO-004, RF-SAU-EXECUCAO-005, RF-SAU-EXECUCAO-006, RF-SAU-EXECUCAO-007, RF-SAU-EXECUCAO-009, RF-SAU-EXECUCAO-010, RF-SAU-EXECUCAO-011, RF-SAU-EXECUCAO-012, RF-SAU-EXECUCAO-013, RF-SAU-EXECUCAO-016, RF-SAU-EXERCICIO-005, RF-SAU-TREINO-001, RF-SAU-TREINO-002, RF-SAU-TREINO-003, RF-SAU-TREINO-004, RF-SAU-TREINO-005, RF-SAU-TREINO-006, RF-SAU-TREINO-007, RF-SAU-TREINO-008, RF-SAU-TREINO-010, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-TREINO-016, RF-SAU-TREINO-017, RF-SAU-TREINO-018. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `SetRow` | `7ca14cadeb36cf5c` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do componente do design system |
| 2026-12-16 | base alterada | Componente `SetRow` (9b27b89f→7ca14cad) |
