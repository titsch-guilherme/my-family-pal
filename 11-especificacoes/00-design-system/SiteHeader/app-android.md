---
id: ESP-DS-SiteHeader-app-android
status: obsoleta   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: SiteHeader
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/SiteHeader]
afeta: [app-android]
base: 5f75701013844da1
atualizado: 2026-12-10
---

# SiteHeader · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpSiteHeader` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/SiteHeader/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/SiteHeader/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpSiteHeader.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-site-header__skip`: padding 10px 16px · border-radius 12px · font 700 15px/1.2 "DM Sans"
- `.mfp-site-header__inner`: gap 12px · max-width calc(1040px + 2 * 24px) · margin-inline auto · min-height 64px · padding-inline 16px
- `.mfp-site-header__brand`: height 36px
- `.mfp-site-header__list`: gap 4px · margin 0 · padding 0
- `.mfp-site-header__link`: gap 8px · min-height 44px · padding 0 12px · border-radius 999px · font 500 15px/1.2 "DM Sans" · border 0
- `.mfp-site-header__actions`: gap 8px
- `.mfp-site-header__panel`: padding 8px 16px 16px
- `.mfp-site-header__inner` (min-width: 600px): padding-inline 24px
- `.mfp-site-header__brand` (min-width: 600px): height 40px

## 3. Quem depende

- **Telas:** EmailListaDeEspera, Landing404, LandingExcluirConta, LandingInicio, LandingListaDeEspera, LandingPrivacidade, LandingRecursos.
- **RFs:** RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003, RF-LND-COOKIES-004, RF-LND-COOKIES-005, RF-LND-COOKIES-006, RF-LND-ESPERA-001, RF-LND-ESPERA-002, RF-LND-ESPERA-003, RF-LND-ESPERA-004, RF-LND-ESPERA-005, RF-LND-ESPERA-006, RF-LND-IDIOMA-001, RF-LND-IDIOMA-002, RF-LND-IDIOMA-003, RF-LND-IDIOMA-004, RF-LND-IDIOMA-005, RF-LND-IDIOMA-006, RF-LND-INEXISTENTE-001, RF-LND-INEXISTENTE-002, RF-LND-INICIO-001, RF-LND-INICIO-002, RF-LND-INICIO-003, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-007, RF-LND-INICIO-008, RF-LND-INICIO-009, RF-LND-INICIO-010, RF-LND-INICIO-011, RF-LND-LEGAL-001, RF-LND-LEGAL-002, RF-LND-LEGAL-003, RF-LND-LEGAL-004, RF-LND-LEGAL-005, RF-LND-RECURSOS-001, RF-LND-RECURSOS-002, RF-LND-RECURSOS-003, RF-LND-RECURSOS-004, RF-LND-RECURSOS-005, RF-LND-RECURSOS-006. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `SiteHeader` | `562c1669c8022c4b` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Não se aplica ao Android: o README aprovado (Mapeamento) diz "Android / iOS: Não se aplica" (cabeçalho do site). Status `obsoleta` para tirar da fila.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → obsoleta |  |
