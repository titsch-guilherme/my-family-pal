---
id: ESP-DS-SiteFooter-app-android
status: obsoleta   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: SiteFooter
componente: app-android
deriva_de: [05-design/design-system/componentes/3-aprovado/SiteFooter]
afeta: [app-android]
base: 601533ca2c85a382
atualizado: 2026-12-10
---

# SiteFooter · app-android

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `MfpSiteFooter` em `:core:designsystem` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/SiteFooter/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/SiteFooter/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpSiteFooter.kt`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-site-footer__inner`: gap 32px · max-width calc(1040px + 2 * 24px) · margin-inline auto · padding 48px 16px 32px
- `.mfp-site-footer__brand`: height 40px
- `.mfp-site-footer__tagline`: margin 12px 0 0 · font 600 22px/1.25 "Fraunces", Georgia, "Times New Roman", serif · max-width 18ch
- `.mfp-site-footer__cols`: gap 24px 16px
- `.mfp-site-footer__title`: margin 0 0 8px · font 700 14px/1.3 "DM Sans"
- `.mfp-site-footer__list`: margin 0 · padding 0
- `.mfp-site-footer__link`: min-height 44px · font 400 15px/1.3 "DM Sans" · border 0 · padding 0
- `.mfp-site-footer__legal`: margin 0 · padding-top 24px · font 400 13px/1.5 "DM Sans"
- `.mfp-site-footer__inner` (min-width: 600px): padding-inline 24px

## 3. Quem depende

- **Telas:** Landing404, LandingExcluirConta, LandingInicio, LandingListaDeEspera, LandingPrivacidade, LandingRecursos.
- **RFs:** RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003, RF-LND-COOKIES-004, RF-LND-COOKIES-005, RF-LND-COOKIES-006, RF-LND-ESPERA-001, RF-LND-ESPERA-002, RF-LND-ESPERA-003, RF-LND-ESPERA-004, RF-LND-ESPERA-005, RF-LND-ESPERA-006, RF-LND-IDIOMA-001, RF-LND-IDIOMA-002, RF-LND-IDIOMA-003, RF-LND-IDIOMA-004, RF-LND-IDIOMA-005, RF-LND-IDIOMA-006, RF-LND-INEXISTENTE-001, RF-LND-INEXISTENTE-002, RF-LND-INICIO-001, RF-LND-INICIO-002, RF-LND-INICIO-003, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-007, RF-LND-INICIO-008, RF-LND-INICIO-009, RF-LND-INICIO-010, RF-LND-INICIO-011, RF-LND-LEGAL-001, RF-LND-LEGAL-002, RF-LND-LEGAL-003, RF-LND-LEGAL-004, RF-LND-LEGAL-005, RF-LND-RECURSOS-001, RF-LND-RECURSOS-002, RF-LND-RECURSOS-003, RF-LND-RECURSOS-004, RF-LND-RECURSOS-005, RF-LND-RECURSOS-006. As specs de tela desses RFs em `app-android` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR)).
- `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `SiteFooter` | `71263947a27618fc` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Não se aplica ao Android: o README aprovado (Mapeamento) diz "Android / iOS: Não se aplica" (rodapé do site). Status `obsoleta` para tirar da fila.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-10 | status a fazer → obsoleta |  |
