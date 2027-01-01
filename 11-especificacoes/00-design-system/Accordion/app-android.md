---
id: ESP-DS-Accordion-app-android
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar Sobre o app
componente_ds: Accordion
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/Accordion]
afeta: [app-android]
base: 2f56be7555ad15bb
atualizado: 2026-12-13
---

# Accordion · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | ⚠️ | `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpAccordion.kt`: confira contra o README aprovado e complete variantes e estados |

## 2. O que implementar

- **Alvo:** `MfpAccordion` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Accordion/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Accordion/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpAccordion.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-accordion__summary`: gap 16px · min-height 60px · padding 16px 4px · font 700 17px/1.3 "DM Sans" · border-radius 8px
- `.mfp-accordion__icon`: width 32px · height 32px · border-radius 999px
- `.mfp-accordion__panel`: padding 0 4px 20px · max-width 68ch · font 400 16px/1.6 "DM Sans"

## 3. Quem depende

- **Telas:** LandingInicio, LandingPrivacidade, ListaDeCompras, SobreApp.
- **RFs:** RF-ALI-COMPRAS-001, RF-ALI-COMPRAS-002, RF-ALI-COMPRAS-003, RF-ALI-COMPRAS-004, RF-ALI-COMPRAS-005, RF-ALI-COMPRAS-006, RF-ALI-COMPRAS-007, RF-ALI-COMPRAS-008, RF-IDF-SOBRE-001, RF-IDF-SOBRE-002, RF-IDF-SOBRE-003, RF-IDF-SOBRE-004, RF-IDF-SOBRE-005, RF-IDF-SOBRE-006, RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003, RF-LND-COOKIES-004, RF-LND-COOKIES-005, RF-LND-COOKIES-006, RF-LND-ESPERA-001, RF-LND-ESPERA-002, RF-LND-ESPERA-003, RF-LND-IDIOMA-001, RF-LND-IDIOMA-002, RF-LND-IDIOMA-003, RF-LND-IDIOMA-004, RF-LND-IDIOMA-005, RF-LND-IDIOMA-006, RF-LND-INICIO-001, RF-LND-INICIO-002, RF-LND-INICIO-003, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-007, RF-LND-INICIO-008, RF-LND-INICIO-009, RF-LND-INICIO-010, RF-LND-INICIO-011, RF-LND-LEGAL-001, RF-LND-LEGAL-002, RF-LND-LEGAL-003, RF-LND-LEGAL-005. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Accordion` | `ceea928c8d42482f` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Implementado em `core/designsystem/.../components/MfpAccordion.kt` para as perguntas frequentes do SobreApp (DEC-217): o README aprovado ainda diz "não previsto" nos apps e o mapeamento vai para `/sincronizar-prototipo` com o SobreApp. `AnimatedVisibility` no painel; acessibilidade com as ações de expandir e recolher.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → obsoleta |  |
| 2026-12-13 | base alterada | Componente `Accordion` (630532d0→ceea928c) |
| 2026-12-13 | status obsoleta → em implementação | Implementar Sobre o app |
