---
id: ESP-DS-TabBar-app-android
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: TabBar
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/TabBar]
afeta: [app-android]
base: b264746da9e1ecd3
atualizado: 2026-12-10
---

# TabBar · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpTabBar` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/TabBar/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/TabBar/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpTabBar.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-tab-bar`: padding 6px 4px max(6px, env(safe-area-inset-bottom))
- `.mfp-tab-bar__item`: gap 3px · min-height 52px · padding 4px 2px · border 0 · font 500 12px/1.2 "DM Sans" · border-radius 12px
- `.mfp-tab-bar__icon`: width 56px · height 30px · border-radius 999px
- `.mfp-tab-bar__badge`: min-width 16px · height 16px · padding 0 4px · border-radius 999px · font 700 10px/16px "DM Sans"

## 3. Quem depende

- **Telas:** AvaliacaoCorporal, Convite, DadosEConexao, Familia, FamiliaAdaptativa, InicioDependente, NavegacaoPrincipal, Objetivos, Progresso, TreinosPlano.
- **RFs:** RF-APP-DADOS-001, RF-APP-DADOS-002, RF-APP-DADOS-003, RF-APP-DADOS-004, RF-APP-NAV-001, RF-APP-NAV-002, RF-APP-NAV-003, RF-APP-NAV-004, RF-APP-NAV-005, RF-APP-NAV-006, RF-APP-NAV-007, RF-APP-NAV-008, RF-APP-NAV-009, RF-APP-NAV-010, RF-IDF-CONVITE-001, RF-IDF-CONVITE-002, RF-IDF-CONVITE-003, RF-IDF-CONVITE-005, RF-IDF-FAMILIA-002, RF-IDF-FAMILIA-003, RF-IDF-MEMBRO-001, RF-IDF-MEMBRO-005, RF-SAU-EXECUCAO-001, RF-SAU-OBJETIVO-001, RF-SAU-OBJETIVO-002, RF-SAU-OBJETIVO-003, RF-SAU-OBJETIVO-004, RF-SAU-OBJETIVO-005, RF-SAU-OBJETIVO-006, RF-SAU-OBJETIVO-007, RF-SAU-PROGRESSO-001, RF-SAU-PROGRESSO-002, RF-SAU-PROGRESSO-003, RF-SAU-PROGRESSO-004, RF-SAU-PROGRESSO-005, RF-SAU-PROGRESSO-006, RF-SAU-PROGRESSO-007, RF-SAU-PROGRESSO-008, RF-SAU-TREINO-001, RF-SAU-TREINO-002, RF-SAU-TREINO-003, RF-SAU-TREINO-004, RF-SAU-TREINO-005, RF-SAU-TREINO-006, RF-SAU-TREINO-008, RF-SAU-TREINO-010, RF-SAU-TREINO-011, RF-SAU-TREINO-012, RF-SAU-TREINO-013, RF-SAU-TREINO-014, RF-SAU-TREINO-015, RF-SAU-TREINO-016. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `TabBar` | `09a5d97222cbf08e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
`MfpNavigationSuite` em `MfpNavigation.kt`: `NavigationBar` em compact sobre `bg-surface`, pílula do ativo com o par do módulo (Cardápio → Alimentação, Treinos → Saúde, Assistente → Assistente; Início e Família com `bg-subtle`), rótulo sempre visível (700 no ativo) e selo de falha (`badge`, `danger`). Escondida nos fluxos de entrada (`visible = false`).
Falta: ícones Lucide (ADR-0029) e teste de UI instrumentado.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → em implementação |  |
