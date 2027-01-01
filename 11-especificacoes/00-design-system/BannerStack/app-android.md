---
id: ESP-DS-BannerStack-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: BannerStack
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/BannerStack]
afeta: [app-android]
base: e9b6cbcf28ae2c7d
atualizado: 2026-12-19
---

# BannerStack · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | ⚠️ | `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpBannerStack.kt`: confira contra o README aprovado e complete variantes e estados |

## 2. O que implementar

- **Alvo:** `MfpBannerStack` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/BannerStack/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/BannerStack/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpBannerStack.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-banner-stack`: gap 8px
- `.mfp-banner-stack--expanded`: gap 8px
- `.mfp-banner-stack--collapsed`: gap 0
- `.mfp-banner-stack__peek`: height 6px · margin 0 12px · border 1px solid color-mix(in srgb, var(--mfp-warning-fg) 28%, transparent) · border-radius 0 0 12px 12px
- `.mfp-banner-stack__toggle`: margin-top 4px

## 3. Quem depende

- **Telas:** Cardapio.
- **RFs:** RF-ALI-CARDAPIO-001, RF-ALI-CARDAPIO-002, RF-ALI-CARDAPIO-003, RF-ALI-CARDAPIO-004, RF-ALI-CARDAPIO-005, RF-ALI-CARDAPIO-006, RF-ALI-CARDAPIO-008, RF-ALI-CARDAPIO-009, RF-ALI-CARDAPIO-010, RF-ALI-CARDAPIO-011, RF-ALI-CARDAPIO-012, RF-ALI-CARDAPIO-013, RF-ALI-CARDAPIO-014, RF-ALI-CARDAPIO-015, RF-ALI-CARDAPIO-016, RF-ALI-CARDAPIO-017, RF-ALI-CARDAPIO-018, RF-ALI-CARDAPIO-019, RF-ALI-CARDAPIO-020, RF-ALI-CARDAPIO-021, RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-008, RF-ALI-MACRO-007, RF-ALI-RESTRICAO-004. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `BannerStack` | `9d22d682b2284825` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-19 | criada | gerada a partir do componente do design system |
