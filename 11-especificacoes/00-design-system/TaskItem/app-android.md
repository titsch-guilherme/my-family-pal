---
id: ESP-DS-TaskItem-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: TaskItem
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/TaskItem]
afeta: [app-android]
base: 89e71d888c393140
atualizado: 2026-12-24
---

# TaskItem · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpTaskItem` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/TaskItem/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/TaskItem/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpTaskItem.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-task-item`: gap 8px · min-height 56px
- `.mfp-task-item__check`: width 44px · height 44px · margin 0 -6px 0 -8px · padding 0 · border 0 · border-radius 999px
- `.mfp-task-item__circle`: width 26px · height 26px · border 2px solid var(--mfp-border-control) · border-radius 999px
- `.mfp-task-item__icon`: width 36px · height 36px · border-radius 12px
- `.mfp-task-item__text`: min-width 0 · min-height 44px · gap 2px · border-radius 8px
- `.mfp-task-item__title`: font 700 15px/1.3 "DM Sans"
- `.mfp-task-item__meta`: gap 2px 8px · font 400 13px/1.35 "DM Sans"
- `.mfp-task-item__stars`: gap 4px · padding 1px 7px 1px 5px · border-radius 999px

## 3. Quem depende

- **Telas:** QuadroTarefas, Recompensas.
- **RFs:** RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-005, RF-TAR-ESTRELA-004, RF-TAR-ESTRELA-005, RF-TAR-HABITO-001, RF-TAR-LEMBRETE-004, RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-003, RF-TAR-QUADRO-004, RF-TAR-QUADRO-005, RF-TAR-QUADRO-006, RF-TAR-QUADRO-007, RF-TAR-QUADRO-008, RF-TAR-QUADRO-009, RF-TAR-QUADRO-010, RF-TAR-ROTINA-002. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `TaskItem` | `2ee5e2552a7665d2` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do componente do design system |
