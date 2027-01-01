---
id: ESP-DS-Widget-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: Widget
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/Widget]
afeta: [app-android]
base: 50af32ae5083edd0
atualizado: 2027-01-01
---

# Widget · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | ⚠️ | `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpWidget.kt`: confira contra o README aprovado e complete variantes e estados |

## 2. O que implementar

- **Alvo:** `MfpWidget` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Widget/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Widget/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpWidget.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-widget`: gap 8px · min-height 168px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 28px · font inherit
- `.mfp-widget--square`: min-height 0
- `.mfp-widget--square`: min-height auto
- `.mfp-widget--circle`: width 100% · max-width 220px
- `.mfp-widget__head`: gap 8px · min-width 0
- `.mfp-widget__icon`: width 28px · height 28px · border-radius 999px
- `.mfp-widget__title`: margin 0 · font 700 11px/1.25 "DM Sans"
- `.mfp-widget__value`: margin 0 · font 600 28px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- `.mfp-widget__label`: margin 0 · font 500 15px/1.35 "DM Sans"
- `.mfp-widget__meta`: margin 0 · font 400 13px/1.4 "DM Sans"
- `.mfp-widget__foot`: margin-top auto · gap 8px
- `.mfp-widget__ring`: width 64px · border-radius 50%
- `.mfp-widget--circle`: border-radius 50% · border 0 · padding 0 · gap 2px
- `.mfp-widget__ring-content`: gap 0 · padding 0 8px
- `.mfp-widget__art`: width 34% · max-width 112px
- `.mfp-widget__check`: width 24px · height 24px · border-radius 50%
- `.mfp-widget__flame`: width 22px · height 22px

## 3. Quem depende

- **Telas:** InicioPainel, QuadroTarefas.
- **RFs:** RF-INI-PAINEL-001, RF-INI-PAINEL-002, RF-INI-PAINEL-003, RF-INI-PAINEL-004, RF-INI-PAINEL-005, RF-INI-PAINEL-006, RF-INI-PAINEL-007, RF-INI-PAINEL-008, RF-INI-PAINEL-009, RF-INI-PAINEL-010, RF-INI-PAINEL-011, RF-INI-PAINEL-012, RF-INI-PASSOS-004, RF-INI-RESUMO-001, RF-INI-RESUMO-002, RF-INI-RESUMO-005, RF-INI-RESUMO-006, RF-INI-RESUMO-007, RF-TAR-CHORE-002, RF-TAR-CHORE-003, RF-TAR-CHORE-005, RF-TAR-HABITO-001, RF-TAR-LEMBRETE-004, RF-TAR-QUADRO-001, RF-TAR-QUADRO-002, RF-TAR-QUADRO-003, RF-TAR-QUADRO-004, RF-TAR-QUADRO-005, RF-TAR-QUADRO-006, RF-TAR-QUADRO-007, RF-TAR-QUADRO-008, RF-TAR-QUADRO-009, RF-TAR-QUADRO-010, RF-TAR-ROTINA-002. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Widget` | `dd295e73e86eeee8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do componente do design system |
| 2026-12-24 | base alterada | Componente `Widget` (322dbe14→37e87a4e) |
| 2026-12-24 | base alterada | Componente `Widget` (37e87a4e→0a61678c) |
| 2027-01-01 | base alterada | Componente `Widget` (0a61678c→dd295e73) |
