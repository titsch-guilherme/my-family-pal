---
id: ESP-DS-FoodItem-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: FoodItem
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/FoodItem]
afeta: [app-android]
base: 4caf60acb6281648
atualizado: 2026-12-12
---

# FoodItem · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpFoodItem` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/FoodItem/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/FoodItem/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpFoodItem.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-food-item`: gap 4px 12px · padding 12px 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- `.mfp-food-item__name`: margin 0 · font 700 15px/1.3 "DM Sans" · gap 6px
- `.mfp-food-item__meta`: margin 0 · gap 4px 6px · font 400 13px/1.35 "DM Sans"
- `.mfp-food-item__badge`: gap 3px · padding 1px 6px · border-radius 999px · font 600 11px/1.4 "DM Sans"
- `.mfp-food-item__macros`: gap 4px 10px · margin 0 · padding 0 · font 500 12px/1.3 "DM Sans"

## 3. Quem depende

- **Telas:** AdicionarAlimento, Alimentos, Receitas.
- **RFs:** RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-002, RF-ALI-ALIMENTO-003, RF-ALI-ALIMENTO-004, RF-ALI-ALIMENTO-005, RF-ALI-ALIMENTO-006, RF-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-008, RF-ALI-ALIMENTO-009, RF-ALI-ALIMENTO-010, RF-ALI-ALIMENTO-011, RF-ALI-ALIMENTO-012, RF-ALI-ALIMENTO-013, RF-ALI-ALIMENTO-014, RF-ALI-ALIMENTO-015, RF-ALI-ALIMENTO-016, RF-ALI-ALIMENTO-018, RF-ALI-ALIMENTO-019, RF-ALI-ALIMENTO-020, RF-ALI-ALIMENTO-021, RF-ALI-ALIMENTO-022, RF-ALI-CARDAPIO-016, RF-ALI-CARDAPIO-021, RF-ALI-COMPRAS-008, RF-ALI-DIARIO-003, RF-ALI-DIARIO-004, RF-ALI-DIARIO-005, RF-ALI-DIARIO-007, RF-ALI-DIARIO-009, RF-ALI-DIARIO-017, RF-ALI-DIARIO-019, RF-ALI-DIARIO-020, RF-ALI-DIARIO-021, RF-ALI-RECEITA-001, RF-ALI-RECEITA-002, RF-ALI-RECEITA-003, RF-ALI-RECEITA-004, RF-ALI-RECEITA-005, RF-ALI-RECEITA-008, RF-ALI-RECEITA-009, RF-ALI-RECEITA-010, RF-ALI-RECEITA-012, RF-ALI-RECEITA-013, RF-ALI-RESTRICAO-004, RF-ALI-RESTRICAO-005, RF-ALI-RESTRICAO-006. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `FoodItem` | `5f00a26c7b5ea326` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do componente do design system |
