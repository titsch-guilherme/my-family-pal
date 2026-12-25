---
id: ESP-DS-EnergySummaryCompact-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: EnergySummaryCompact
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/EnergySummaryCompact]
afeta: [app-android]
base: 7d01018fad597bca
atualizado: 2026-12-12
---

# EnergySummaryCompact · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpEnergySummaryCompact` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/EnergySummaryCompact/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/EnergySummaryCompact/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpEnergySummaryCompact.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-energy-summary-compact`: gap 12px · padding 10px 12px · border 1px solid var(--mfp-border-default) · border-radius 16px
- `.mfp-energy-summary-compact__ring`: width 44px · border-radius 50%
- `.mfp-energy-summary-compact__text`: min-width 0
- `.mfp-energy-summary-compact__main`: margin 0 · font 500 14px/1.3 "DM Sans"
- `.mfp-energy-summary-compact__sub`: margin 2px 0 0 · font 400 12px/1.3 "DM Sans"
- `.mfp-energy-summary-compact__macros`: gap 5px
- `.mfp-energy-summary-compact__macro`: gap 6px · font 600 10px/1 "DM Sans"
- `.mfp-energy-summary-compact__bar`: height 5px · border-radius 999px

## 3. Quem depende

- **Telas:** AdicionarAlimento, InicioPainel.
- **RFs:** RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-002, RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-008, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-020, RF-ALI-DIARIO-003, RF-ALI-DIARIO-004, RF-ALI-DIARIO-005, RF-ALI-DIARIO-007, RF-ALI-DIARIO-009, RF-ALI-DIARIO-017, RF-ALI-RESTRICAO-005, RF-INI-PAINEL-001, RF-INI-PAINEL-002, RF-INI-PAINEL-003, RF-INI-PAINEL-004, RF-INI-PAINEL-005, RF-INI-PAINEL-006, RF-INI-PAINEL-007, RF-INI-PAINEL-008, RF-INI-PAINEL-009, RF-INI-PAINEL-010, RF-INI-PAINEL-011, RF-INI-PAINEL-012, RF-INI-PASSOS-004, RF-INI-RESUMO-001, RF-INI-RESUMO-002, RF-INI-RESUMO-005, RF-INI-RESUMO-006, RF-INI-RESUMO-007. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do componente do design system |
