---
id: ESP-DS-MonthGrid-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: MonthGrid
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/MonthGrid]
afeta: [app-android]
base: 2b6440bdd1f92dda
atualizado: 2026-12-24
---

# MonthGrid · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpMonthGrid` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/MonthGrid/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/MonthGrid/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpMonthGrid.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-month-grid`: gap 4px
- `.mfp-month-grid__weekdays`: gap 4px
- `.mfp-month-grid__day`: min-width 0 · min-height 56px · gap 4px · padding 4px 2px · border-radius 12px · border 1px solid var(--mfp-border-default)
- `.mfp-month-grid__number`: min-width 26px · height 26px · border-radius 999px · font 500 14px/1 "DM Sans"
- `.mfp-month-grid__dots`: gap 3px · min-height 12px · font 500 11px/1 "DM Sans"
- `.mfp-month-grid__dot`: width 7px · height 7px · border-radius 999px
- `.mfp-month-grid__events`: gap 3px · width 100% · min-width 0
- `.mfp-month-grid__more`: font 500 12px/1.3 "DM Sans" · padding-left 6px

## 3. Quem depende

- **Telas:** Calendario, Habito.
- **RFs:** RF-TAR-AGENDA-003, RF-TAR-AGENDA-004, RF-TAR-AGENDA-005, RF-TAR-CALENDARIO-001, RF-TAR-CALENDARIO-003, RF-TAR-CALENDARIO-004, RF-TAR-CALENDARIO-005, RF-TAR-CALENDARIO-006, RF-TAR-CALENDARIO-007, RF-TAR-HABITO-001, RF-TAR-HABITO-002, RF-TAR-LEMBRETE-004. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `MonthGrid` | `80db64f978f300b8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do componente do design system |
