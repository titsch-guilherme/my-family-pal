---
id: ESP-DS-SessionBar-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: SessionBar
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/SessionBar]
afeta: [app-android]
base: 49ee3c25e00d7c47
atualizado: 2027-01-01
---

# SessionBar · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | ⚠️ | `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpSessionBar.kt`: confira contra o README aprovado e complete variantes e estados |

## 2. O que implementar

- **Alvo:** `MfpSessionBar` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/SessionBar/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/SessionBar/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpSessionBar.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-session-bar`: gap 12px · margin 0 12px 8px · padding 8px 8px 8px 12px · min-height 64px · border 1px solid var(--mfp-border-default) · border-radius 16px
- `.mfp-session-bar__icon`: width 40px · height 40px · border-radius 999px
- `.mfp-session-bar__text`: min-width 0 · gap 2px
- `.mfp-session-bar__title`: margin 0 · font 700 15px/1.3 "DM Sans"
- `.mfp-session-bar__meta`: margin 0 · font 400 13px/1.35 "DM Sans"
- `.mfp-session-bar` (min-width: 600px): width min(100% - 2 * 16px, 640px) · margin-inline auto

## 3. Quem depende

- **Telas:** Objetivos.
- **RFs:** RF-SAU-EXECUCAO-015, RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005, RF-SAU-OBJETIVO-006, RF-SAU-OBJETIVO-007, RF-SAU-PROGRESSO-009. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `SessionBar` | `87ae3ed87370c64b` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-19 | criada | gerada a partir do componente do design system |
| 2026-12-24 | status a fazer → implementada |  |
| 2027-01-01 | base alterada; status implementada → a atualizar | Componente `SessionBar` (ec1771b2→87ae3ed8) |
