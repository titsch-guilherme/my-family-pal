---
id: ESP-RF-LND-ESPERA-003-landing-page
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: Claude (thread do projeto)
rf: RF-LND-ESPERA-003
componente: landing-page
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario, 10-revisoes-de-requisitos/06-landing-page]
afeta: [landing-page]
base: 1c0114ab93fbee02
atualizado: 2026-12-16
---

# RF-LND-ESPERA-003 · landing-page — Informar o uso do e-mail e registrar o consentimento

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-LND-ESPERA-003](../../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario/README.md#rf-lnd-espera-003--informar-o-uso-do-e-mail-e-registrar-o-consentimento) · capacidade `lista-de-espera` · visão do RF: [README](README.md) · fila: [_por-componente/landing-page.md](../../_por-componente/landing-page.md)

> Como visitante, quero saber para que o meu e-mail será usado antes de enviá-lo, para decidir com informação.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-09) |
| Auditoria de prontidão do RF | ⛔ | ADRs aprovados: ADR-0037 (alterado depois da aprovação) |
| Telas em `3-aprovado` | ✅ | EmailListaDeEspera, LandingInicio, LandingListaDeEspera |
| Componentes do design system em `3-aprovado` | ✅ | 21 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-visitante-ate-o-app, 03-lista-de-espera |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** módulo `invite-fallback` em `codigo/apps/landing-page/src/modules/invite-fallback/` (já existe na fundação).
- **Camadas:** `{domain,application,adapters/outbound,adapters/inbound/ui,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/landing-page](../../../../03-arquitetura/02-por-componente/landing-page/README.md) · ficha [04-componentes/landing-page](../../../../04-componentes/landing-page/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-JoinWaitlist` | envia (`POST`, com `Idempotency-Key` por tentativa) | [JoinWaitlist.v1.json](../../../../codigo/contratos/waitlist/commands/JoinWaitlist.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md) |
| `CMD-ConfirmWaitlistEmail` | envia (`POST`, com `Idempotency-Key` por tentativa) | [ConfirmWaitlistEmail.v1.json](../../../../codigo/contratos/waitlist/commands/ConfirmWaitlistEmail.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [EmailListaDeEspera](../../../../05-design/telas/3-aprovado/landing-page/EmailListaDeEspera/README.md) | `confirmacao`, `aviso-lancamento`, `en-US`, `confirmacao` | compact, medium, expanded, large | [EmailListaDeEspera.dc.html](../../../../05-design/telas/3-aprovado/landing-page/EmailListaDeEspera/EmailListaDeEspera.dc.html) | 3-aprovado |
| [LandingInicio](../../../../05-design/telas/3-aprovado/landing-page/LandingInicio/README.md) | `lista-de-espera`, `lojas`, `consentimento`, `preferencias`, `recusado`, `sugestao-idioma`, `en-US` | compact, medium, expanded, large | [LandingInicio.dc.html](../../../../05-design/telas/3-aprovado/landing-page/LandingInicio/LandingInicio.dc.html) | 3-aprovado |
| [LandingListaDeEspera](../../../../05-design/telas/3-aprovado/landing-page/LandingListaDeEspera/README.md) | `confirmado`, `link-expirado`, `erro`, `saiu-da-lista`, `lancado`, `en-US`, `confirmado` | compact, medium, expanded, large | [LandingListaDeEspera.dc.html](../../../../05-design/telas/3-aprovado/landing-page/LandingListaDeEspera/LandingListaDeEspera.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| EmailListaDeEspera | compact | sem navegação | 1 | — | — | o próprio |
| EmailListaDeEspera | medium | sem navegação | 1 | — | — | o próprio |
| EmailListaDeEspera | expanded | sem navegação | 1 | — | — | o próprio |
| EmailListaDeEspera | large | sem navegação | 1 | — | — | o próprio |
| LandingInicio | compact | sem navegação | 1 | 2 colunas | — | o próprio |
| LandingInicio | medium | sem navegação | 1 | 4 colunas | — | o próprio |
| LandingInicio | expanded | sem navegação | 3 (lado a lado) | 3 colunas | — | o próprio |
| LandingInicio | large | sem navegação | 3 (lado a lado) | 4 colunas | — | o próprio |
| LandingListaDeEspera | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| LandingListaDeEspera | medium | sem navegação | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| LandingListaDeEspera | expanded | sem navegação (3 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| LandingListaDeEspera | large | sem navegação (1 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Accordion | [Accordion/web-app.md](../../../00-design-system/Accordion/web-app.md) | 3-aprovado |
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| ChatBubble | [ChatBubble/web-app.md](../../../00-design-system/ChatBubble/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| Chip | [Chip/web-app.md](../../../00-design-system/Chip/web-app.md) | 3-aprovado |
| Composer | [Composer/web-app.md](../../../00-design-system/Composer/web-app.md) | 3-aprovado |
| ConfirmCard | [ConfirmCard/web-app.md](../../../00-design-system/ConfirmCard/web-app.md) | 3-aprovado |
| ConsentBanner | [ConsentBanner/web-app.md](../../../00-design-system/ConsentBanner/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| MealCard | [MealCard/web-app.md](../../../00-design-system/MealCard/web-app.md) | 3-aprovado |
| ProgressBar | [ProgressBar/web-app.md](../../../00-design-system/ProgressBar/web-app.md) | 3-aprovado |
| SiteFooter | [SiteFooter/web-app.md](../../../00-design-system/SiteFooter/web-app.md) | 3-aprovado |
| SiteHeader | [SiteHeader/web-app.md](../../../00-design-system/SiteHeader/web-app.md) | 3-aprovado |
| StoreBadge | [StoreBadge/web-app.md](../../../00-design-system/StoreBadge/web-app.md) | 3-aprovado |

**Mapa da tela para React SSG (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| EmailListaDeEspera | `mfp-badge` | `success` | `Badge` | ✓ |
| EmailListaDeEspera | `mfp-brand-logo` | — | `BrandLogo` | ✓ |
| EmailListaDeEspera | `mfp-button` | `lg`, `outline`, `primary`, `sm`, `text` | `Button` | ✓ |
| EmailListaDeEspera | `mfp-segmented` | — | `Segmented` | falta |
| EmailListaDeEspera | `mfp-store-badge` | — | `StoreBadge` | ✓ |
| EmailListaDeEspera | `mfp-store-badges` | — | `StoreBadges` | ✓ |
| LandingInicio | `mfp-accordion` | — | `Accordion` | ✓ |
| LandingInicio | `mfp-action-dock` | — | `ActionDock` | ✓ |
| LandingInicio | `mfp-avatar` | `tone-`, `tone-1`, `tone-4` | `Avatar` | ✓ |
| LandingInicio | `mfp-badge` | `info`, `lg`, `success` | `Badge` | ✓ |
| LandingInicio | `mfp-banner` | `info`, `success` | `Banner` | ✓ |
| LandingInicio | `mfp-brand-logo` | — | `BrandLogo` | ✓ |
| LandingInicio | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| LandingInicio | `mfp-card` | — | `Card` | ✓ |
| LandingInicio | `mfp-chat` | — | `Chat` | falta |
| LandingInicio | `mfp-chat-bubble` | `assistant`, `user` | `ChatBubble` | falta |
| LandingInicio | `mfp-chat-result` | — | `ChatResult` | falta |
| LandingInicio | `mfp-checkbox` | — | `Checkbox` | ✓ |
| LandingInicio | `mfp-chip` | `suggestion` | `Chip` | ✓ |
| LandingInicio | `mfp-composer` | `entry` | `Composer` | falta |
| LandingInicio | `mfp-confirm-card` | — | `ConfirmCard` | falta |
| LandingInicio | `mfp-field` | — | `Field` | ✓ |
| LandingInicio | `mfp-icon-button` | `filled` | `IconButton` | ✓ |
| LandingInicio | `mfp-link` | — | `Link` | falta |
| LandingInicio | `mfp-list-item` | `compact` | `ListItem` | ✓ |
| LandingInicio | `mfp-macro-bar` | — | `MacroBar` | ✓ |
| LandingInicio | `mfp-meal-card` | — | `MealCard` | ✓ |
| LandingInicio | `mfp-progress` | `saude` | `Progress` | falta |
| LandingInicio | `mfp-progress-label` | — | `ProgressLabel` | falta |
| LandingInicio | `mfp-segmented` | — | `Segmented` | falta |
| LandingInicio | `mfp-site-footer` | — | `SiteFooter` | ✓ |
| LandingInicio | `mfp-site-header` | — | `SiteHeader` | ✓ |
| LandingInicio | `mfp-store-badge` | — | `StoreBadge` | ✓ |
| LandingInicio | `mfp-store-badges` | — | `StoreBadges` | ✓ |
| LandingListaDeEspera | `mfp-action-dock` | — | `ActionDock` | ✓ |
| LandingListaDeEspera | `mfp-badge` | `lg` | `Badge` | ✓ |
| LandingListaDeEspera | `mfp-banner` | `danger`, `info`, `success` | `Banner` | ✓ |
| LandingListaDeEspera | `mfp-brand-logo` | — | `BrandLogo` | ✓ |
| LandingListaDeEspera | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| LandingListaDeEspera | `mfp-checkbox` | — | `Checkbox` | ✓ |
| LandingListaDeEspera | `mfp-field` | `error` | `Field` | ✓ |
| LandingListaDeEspera | `mfp-icon-button` | — | `IconButton` | ✓ |
| LandingListaDeEspera | `mfp-link` | — | `Link` | falta |
| LandingListaDeEspera | `mfp-segmented` | — | `Segmented` | falta |
| LandingListaDeEspera | `mfp-site-footer` | — | `SiteFooter` | ✓ |
| LandingListaDeEspera | `mfp-site-header` | — | `SiteHeader` | ✓ |
| LandingListaDeEspera | `mfp-store-badge` | — | `StoreBadge` | ✓ |
| LandingListaDeEspera | `mfp-store-badges` | — | `StoreBadges` | ✓ |

Variante no código: prop `variant`/`size`. Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- EmailListaDeEspera: `.em-stage`: width 100% · max-width 600px · margin-inline auto · padding 16px 12px 64px · gap 12px
- EmailListaDeEspera: `.em-meta`: margin 0 · padding 12px 16px · border 2px dashed var(--mfp-border-control) · border-radius 16px · gap 4px 12px · font 400 13px/1.45 "DM Sans"
- EmailListaDeEspera: `.em-meta dd`: margin 0
- EmailListaDeEspera: `.em-meta code`: font 500 12px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace
- EmailListaDeEspera: `.em-mail`: border 1px solid var(--mfp-border-default) · border-radius 16px · padding 24px 20px
- EmailListaDeEspera: `.em-mail .mfp-brand-logo`: height 32px
- EmailListaDeEspera: `.em-badge`: margin-top 24px
- EmailListaDeEspera: `.em-h1`: margin 16px 0 0 · font 600 28px/1.15 "Fraunces", Georgia, "Times New Roman", serif
- EmailListaDeEspera: `.em-p`: margin 16px 0 0 · font 400 16px/1.6 "DM Sans"
- EmailListaDeEspera: `.em-small`: margin 16px 0 0 · font 400 14px/1.55 "DM Sans"
- EmailListaDeEspera: `.em-cta`: margin-top 24px · gap 12px
- EmailListaDeEspera: `.em-cta .mfp-store-badges`: width 100%
- EmailListaDeEspera: `.em-url`: margin 8px 0 0 · font 400 13px/1.5 "DM Sans"
- EmailListaDeEspera: `.em-rule`: margin 32px 0 0 · border 0
- EmailListaDeEspera: `.em-foot`: margin 16px 0 0 · font 400 13px/1.55 "DM Sans"
- EmailListaDeEspera: `.em-root .proto-dock--floating`: width min(340px, calc(100% - 32px))
- EmailListaDeEspera: `.em-stage` (min-width: 600px): padding 40px 0 64px
- EmailListaDeEspera: `.em-mail` (min-width: 600px): padding 40px 40px 32px
- EmailListaDeEspera: `.em-h1` (min-width: 600px): font-size 32px
- LandingInicio: `.lp-page`: min-height 100vh
- LandingInicio: `.lp-wrap`: max-width calc(1040px + 2 * 24px) · margin-inline auto · padding-inline 16px
- LandingInicio: `.lp-section`: padding-block 48px
- LandingInicio: `.lp-h1`: margin 0 · font 600 clamp(40px, 9vw, 76px)/1.02 "Fraunces", Georgia, "Times New Roman", serif
- LandingInicio: `.lp-h1--page`: font-size clamp(36px, 7vw, 56px) · line-height 1.06
- LandingInicio: `.lp-h2`: margin 0 · font 600 clamp(30px, 5.4vw, 46px)/1.08 "Fraunces", Georgia, "Times New Roman", serif
- LandingInicio: `.lp-h3`: margin 0 · font 600 20px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- LandingInicio: `.lp-lead`: margin 0 · max-width 34em · font 400 18px/1.55 "DM Sans"
- LandingInicio: `.lp-body`: margin 0 · max-width 60ch · font 400 16px/1.6 "DM Sans"
- LandingInicio: `.lp-wrap` (min-width: 600px): padding-inline 24px
- LandingInicio: `.lp-section` (min-width: 840px): padding-block calc(64px + 32px)
- LandingInicio: `.lp-lead` (min-width: 840px): font-size 20px
- LandingInicio: `.lp-consent`: max-height calc(100vh - 24px) · border-radius 16px
- LandingInicio: `.lp-consent__prefs`: gap 8px · margin-top 12px
- LandingInicio: `.lp-consent` (min-width: 600px): width min(560px, calc(100% - 48px))
- LandingInicio: `.lp-root .proto-dock--floating`: width min(340px, calc(100% - 32px))
- LandingInicio: `.lp-dock-notes`: gap 2px 8px · margin 0 · padding-top 6px · font 500 11.5px/1.35 "DM Sans"
- LandingInicio: `.lp-dock-notes dd`: margin 0
- LandingInicio: `.lp-dock-notes code`: font 500 11px/1.35 ui-monospace, SFMono-Regular, Menlo, monospace
- LandingInicio: `.lp-consent__current`: margin 8px 0 0 · padding 8px 10px · border-radius 12px · font 400 13px/1.45 "DM Sans"
- LandingInicio: `.lp-consent__close`: margin -6px -8px 0 auto
- LandingInicio: `.lp-langhint__inner`: gap 8px 12px · padding-block 10px
- LandingInicio: `.lp-langhint__inner > svg`: width 20px · height 20px
- LandingInicio: `.lp-langhint__text`: margin 0 · font 500 15px/1.4 "DM Sans"
- LandingInicio: `.lp-langhint__actions`: gap 8px
- LandingInicio: `.lp-hero`: padding-block 32px 48px
- LandingInicio: `.lp-hero__grid`: gap 40px
- LandingInicio: `.lp-hero__text`: gap 20px
- LandingInicio: `.lp-hero__cta`: gap 12px
- LandingInicio: `.lp-hero__note`: margin 0 · font 400 14px/1.45 "DM Sans"
- LandingInicio: `.lp-cabinet`: gap 10px · width 100% · max-width 460px · margin-inline auto
- LandingInicio: `.lp-cabinet__door`: border-radius 28px
- LandingInicio: `.lp-cabinet__handle`: width 6px · height 52px · border-radius 3px
- LandingInicio: `.lp-cabinet__counter`: border-radius 28px
- LandingInicio: `.lp-cabinet__ball`: width 30% · border-radius 50%
- LandingInicio: `.lp-hero` (min-width: 840px): padding-block 64px calc(64px + 32px)
- LandingInicio: `.lp-hero__grid` (min-width: 840px): gap 48px
- LandingInicio: `.lp-hero__text .lp-lead` (min-width: 840px): max-width 30em
- LandingInicio: `.lp-waitlist`: width 100% · max-width 560px
- LandingInicio: `.lp-waitlist__row`: gap 8px
- LandingInicio: `.lp-waitlist__row .mfp-field__input`: min-height 54px
- LandingInicio: `.lp-steps__list`: margin 32px 0 0 · padding 0 · gap 24px
- LandingInicio: `.lp-step`: gap 16px · padding-top 20px
- LandingInicio: `.lp-step__num`: font 600 44px/0.9 "Fraunces", Georgia, "Times New Roman", serif · min-width 1ch
- LandingInicio: `.lp-step .lp-body`: margin-top 8px
- LandingInicio: `.lp-steps__list` (min-width: 840px): gap 32px
- LandingInicio: `.lp-sechead`: gap 16px · max-width 720px
- LandingInicio: `.lp-modules`: gap 16px · margin-top 32px
- LandingInicio: `.lp-module`: gap 12px · padding 24px 20px · border-radius 28px
- LandingInicio: `.lp-module__icon`: width 48px · height 48px · border-radius 999px
- LandingInicio: `.lp-module__icon svg`: width 24px · height 24px
- LandingInicio: `.lp-points`: margin 0 · padding 0 · gap 8px · font 400 15px/1.45 "DM Sans"
- LandingInicio: `.lp-points li`: gap 8px
- LandingInicio: `.lp-points svg`: width 20px · height 20px · margin-top 1px
- LandingInicio: `.lp-more`: font 500 15px/1.4 "DM Sans"
- LandingInicio: `.lp-module__sample`: margin-top auto · padding-top 12px
- LandingInicio: `.lp-module__sample .mfp-composer`: padding 0
- LandingInicio: `.lp-sample-progress + .lp-sample-progress`: margin-top 16px
- LandingInicio: `.lp-sample-progress .mfp-text-label`: margin-bottom 6px
- LandingInicio: `.lp-ai__band`: gap 32px · padding 32px 20px · border-radius 28px
- LandingInicio: `.lp-ai__text`: gap 20px
- LandingInicio: `.lp-ai__lead`: margin 0 · font 400 18px/1.55 "DM Sans" · max-width 32em
- LandingInicio: `.lp-ai__band .lp-points`: font-size 16px
- LandingInicio: `.lp-ai__chat`: margin 0 · padding 16px · border-radius 20px
- LandingInicio: `.lp-ai__chat figcaption`: margin 0 0 12px · font 500 13px/1.4 "DM Sans"
- LandingInicio: `.lp-ai__chat .mfp-confirm-card`: max-width 92%
- LandingInicio: `.lp-ai__band` (min-width: 840px): padding 48px
- LandingInicio: `.lp-split`: gap 32px
- LandingInicio: `.lp-split__intro`: gap 16px
- LandingInicio: `.lp-facts`: margin 24px 0 0 · padding 0 · gap 20px
- LandingInicio: `.lp-fact`: gap 12px
- LandingInicio: `.lp-fact__icon`: width 40px · height 40px · border-radius 999px
- LandingInicio: `.lp-fact__icon svg`: width 20px · height 20px
- LandingInicio: `.lp-fact .mfp-text-title`: margin-bottom 4px
- LandingInicio: `.lp-minor`: max-width 440px
- LandingInicio: `.lp-minor .mfp-list-item`: padding-inline 0
- LandingInicio: `.lp-split` (min-width: 840px): gap 64px
- LandingInicio: `.lp-facts` (min-width: 840px): gap 24px
- LandingInicio: `.lp-soon__list`: margin 32px 0 0 · padding 0 · gap 24px
- LandingInicio: `.lp-soon__item`: gap 8px · padding-top 16px
- LandingInicio: `.lp-soon__item svg`: width 28px · height 28px · margin-bottom 4px
- LandingInicio: `.lp-faq`: gap 32px
- LandingInicio: `.lp-faq__intro`: gap 16px
- LandingInicio: `.lp-faq` (min-width: 840px): gap 48px
- LandingInicio: `.lp-final__inner`: gap 20px · padding-top 40px
- LandingInicio: `.lp-final__dots`: gap 8px
- LandingInicio: `.lp-final__dots span`: width 14px · height 14px · border-radius 50%
- LandingInicio: `@supports not (animation-timeline: view())`: max-width 599px) { .lp-root:has(.lp-wl-dock) .mfp-site-footer { padding-bottom: calc(64px + 76px)
- LandingListaDeEspera: `.lp-page`: min-height 100vh
- LandingListaDeEspera: `.lp-wrap`: max-width calc(1040px + 2 * 24px) · margin-inline auto · padding-inline 16px
- LandingListaDeEspera: `.lp-section`: padding-block 48px
- LandingListaDeEspera: `.lp-h1`: margin 0 · font 600 clamp(40px, 9vw, 76px)/1.02 "Fraunces", Georgia, "Times New Roman", serif
- LandingListaDeEspera: `.lp-h1--page`: font-size clamp(36px, 7vw, 56px) · line-height 1.06
- LandingListaDeEspera: `.lp-h2`: margin 0 · font 600 clamp(30px, 5.4vw, 46px)/1.08 "Fraunces", Georgia, "Times New Roman", serif
- LandingListaDeEspera: `.lp-h3`: margin 0 · font 600 20px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- LandingListaDeEspera: `.lp-lead`: margin 0 · max-width 34em · font 400 18px/1.55 "DM Sans"
- LandingListaDeEspera: `.lp-body`: margin 0 · max-width 60ch · font 400 16px/1.6 "DM Sans"
- LandingListaDeEspera: `.lp-wrap` (min-width: 600px): padding-inline 24px
- LandingListaDeEspera: `.lp-section` (min-width: 840px): padding-block calc(64px + 32px)
- LandingListaDeEspera: `.lp-lead` (min-width: 840px): font-size 20px
- LandingListaDeEspera: `.lp-consent`: max-height calc(100vh - 24px) · border-radius 16px
- LandingListaDeEspera: `.lp-consent__prefs`: gap 8px · margin-top 12px
- LandingListaDeEspera: `.lp-consent` (min-width: 600px): width min(560px, calc(100% - 48px))
- LandingListaDeEspera: `.lp-root .proto-dock--floating`: width min(340px, calc(100% - 32px))
- LandingListaDeEspera: `.lp-wl`: gap 40px · padding-block 48px 64px
- LandingListaDeEspera: `.lp-wl__text`: gap 20px · min-width 0
- LandingListaDeEspera: `.lp-wl__where`: margin 0 · font 500 14px/1.4 "DM Sans"
- LandingListaDeEspera: `.lp-wl .lp-cta`: gap 12px
- LandingListaDeEspera: `.lp-wl__form`: width 100% · max-width 560px
- LandingListaDeEspera: `.lp-wl__row`: gap 8px
- LandingListaDeEspera: `.lp-wl__row .mfp-field__input`: min-height 54px
- LandingListaDeEspera: `.lp-wl .mfp-banner`: width 100% · max-width 560px
- LandingListaDeEspera: `.lp-wl__small`: margin 0 · max-width 60ch · font 400 14px/1.5 "DM Sans"
- LandingListaDeEspera: `.lp-wl__art`: width 100% · max-width 220px · margin-inline auto · gap 10px
- LandingListaDeEspera: `.lp-wl__art span`: border-radius 28px
- LandingListaDeEspera: `.lp-wl__art i`: width 24% · border-radius 50%
- LandingListaDeEspera: `.lp-wl__art--tracejado span:nth-child(2)`: border 2px dashed var(--mfp-border-control)
- LandingListaDeEspera: `.lp-wl__art` (min-width: 840px): max-width 320px
- LandingListaDeEspera: `.lp-wl` (min-width: 840px): padding-block 64px calc(64px * 2)
- LandingListaDeEspera: `.lp-action-dock`: width 100% · max-width calc(1040px + 2 * 24px) · margin-inline auto
- LandingListaDeEspera: `.lp-action-dock` (min-width: 600px): padding-inline 24px

**Capturas esperadas** (capturar-web.cjs (página inteira); arquivo `web-<id>-<tamanho>.png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/06-landing-page/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `inicio-lista-de-espera` | LandingInicio `lista-de-espera` | compact, medium, expanded, large | — |
| `espera-link-expirado` | LandingListaDeEspera `link-expirado` | compact, large | — |

**Fluxos:** [01-visitante-ate-o-app](../../../../05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/README.md), [03-lista-de-espera](../../../../05-design/fluxos/3-aprovado/landing-page/03-lista-de-espera/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-220** (2026-12-13): (DEC-201 a DEC-219 são de outras threads.) **Maestro e Playwright são testes E2E e usam tudo real, sem nenhum mock: 100% caixa preta**, contra a API de dev. Testes automatizados nativos do Android e do iOS (JVM/Roborazzi, swift-snapshot-testing) podem ter dados simulados
- **DEC-224** (2026-12-13): Regra do Playwright e do Maestro: **otimizar os fluxos para cobrir o máximo de cenários possíveis numa única iteração** (jornadas longas e encadeadas, não um fluxo por tela)
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-239** (2026-12-13): `codigo/e2e-web` é um pacote do workspace pnpm (`@mfp/e2e-web`) com `@playwright/test` fixado como dependência de desenvolvimento: a suíte é código do produto e precisa da mesma versão em qualquer máquina, diferente das ferramentas de apoio de `~/projects/.mfp-tools`. As jornadas contra dev só rodam pelo script `e2e…
- **DEC-243** (2026-12-13): No web, o que é só local mora num arquivo `*.local.ts(x)` com um gêmeo `*.release.ts(x)` (que exporta `undefined` ou o vazio). O build de produção troca um pelo outro (`NormalModuleReplacementPlugin` no webpack do web-app; plugin `releaseTwins` em `codigo/apps/scripts/vite-release.ts` na landing e no backoffice), e… _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-244** (2026-12-13): A flag `dev.fakeAdapters` só existe dentro do build local (escolhe entre os perfis memória e completo do `pnpm local:up`): a leitura dela fica no arquivo `*.local` (gancho `useLocalAdapters`), para que o nome nem entre nos bundles. O `@mfp/web-config` recusa `auth.mode "dev"` e qualquer flag `dev.*` em dev e prod. _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-245** (2026-12-13): Módulos web sem serviço recebem em dev e prod um adaptador vazio ou indisponível, nunca o simulado: no web-app, `home`, `foods`, `recipes`, `menu` e `assistant` listam vazio; no backoffice, catálogo e monitoramento do assistente mostram o estado de erro, e o diretório de usuários e famílias fica sem dados até o serv… _(vigente (aprovada pelo responsável em 2026-12-13, cartão de decisão no chat do projeto: "Vazios em dev"))_
- **DEC-300** (2026-12-14): **Aprovado pelo Guilherme em 2026-12-14 (PQ-062, "Aceito as sugestões" na thread):** o web-app guarda a sessão entre cargas da página com o *token handler* da seção de sessão da arquitetura de segurança: o refresh token fica num cookie `mfp_rt` `HttpOnly; Secure; SameSite=Strict; Path=/api/auth` (30 dias, a validade…
- **DEC-304** (2026-12-14): O token handler é uma Lambda do lado query do `servico-identidade-familia` (`mfp-<env>-identidade-familia-tokenhandler`), sem autorizador JWT e **sem nenhuma permissão AWS** (só chama os endpoints públicos do Cognito para um cliente sem segredo). O `config.json` do web-app ganha `auth.tokenHandlerPath: "/api/auth/v1…
- **DEC-305** (2026-12-14): O login web não depende do token handler: se `/api/auth/v1/token` não existe, falha (5xx) ou não responde, o callback troca o código direto no Cognito e essa sessão renova com o refresh token em memória (como antes do handler, sem sobreviver a uma nova carga da página). Um código recusado pelo Cognito (400) não é te…
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-370** (2026-12-14): (Faixa DEC-370 a DEC-389 para o E2E caixa preta; a DEC-220 a DEC-239 está cheia.) **Jornada 03 do iOS com o aceite pelo web.** O app do iOS de dev não recebe o link do convite: ele só chega ao app como link universal, que pede o `apple-app-site-association` publicado e o Team ID de uma conta paga da Apple (PQ-182, P…
- **DEC-374** (2026-12-14): **Web: voltar a um destino retoma a rolagem (RF-APP-NAV-003 C01).** O shell guarda a posição de rolagem por destino e endereço e a devolve quando o destino é retomado, tentando por até 2 s enquanto o conteúdo carrega. Antes a tela voltava ao topo
- **DEC-376** (2026-12-14): **Jornada do módulo 00 (navegação e dados): o que ela não promete.** (1) Os apps de dev não têm os cinco destinos; a jornada confere a ordem dos que existem e a matriz marca `modulo-escondido` nos casos de Alimentação. (2) No celular a barra some nas telas internas: retomar destino e tocar no destino atual (RF-APP-N…
- **DEC-377** (2026-12-14): **Web: retomar um destino guarda a rolagem do elemento que rolou, seja qual for.** A lista de classes que rolam (`.mfp-screen__body`, `.mfp-pane`) deixava de fora o painel de Família em tela larga (`.mfp-family-wide__panes`): depois do deploy do PR 140, a jornada do módulo 00 contra dev voltou ao destino no topo. A…
- **DEC-378** (2026-12-14): **Web: exercício adicionado ao treino entra com alvo em cada série.** O web criava as 3 séries sem repetições nem duração, e o serviço recusa série sem alvo (`set-target-required`, `RN-SAU-TREINO-003`): contra dev, um treino recém-montado não salvava e a tela não dizia nada. As séries passam a entrar com 12 repetiçõ…
- **DEC-379** (2026-12-14): **Web, Treinos: a tela espera a leitura alcançar o comando.** A leitura de Saúde é eventual. Contra dev: (1) a lista dizia "Nenhum treino ainda" logo depois de salvar o treino; (2) o exercício recém-criado abria com "Não foi possível carregar" (404). Agora todo comando do módulo relê os dados na hora e de novo em 0,…
- **DEC-380** (2026-12-14): **Web, Treinos: a tela confia no que acabou de salvar até a leitura mostrar o mesmo.** No detalhe do treino, a leitura logo depois de um comando ainda trazia os exercícios antigos; a tela voltava a eles e a alteração seguinte era montada em cima, desfazendo a anterior (contra dev: a carga recém-posta sumia ao fazer…
- **DEC-381** (2026-12-14): **Web, Treinos: o que o serviço recusava ou a tela escondia.** (1) Adicionar folga ao plano era recusado com 400: a tela mandava o plano como leu, com `planId` e outros campos que o contrato não tem; o adaptador HTTP passa a mandar só nome, modelo e dias ou ciclo. (2) Dois filtros da biblioteca escolhidos em seguida…
- **DEC-382** (2026-12-14): **Jornada 05 (exercícios e treinos) no web: o que ela não promete.** (1) Os cenários do plano (`RF-SAU-TREINO-006` e `-010`) não são dados como cobertos: a jornada monta um plano por estrutura com um treino e uma folga, e os cenários são escritos para arranjos que ela ainda não monta. (2) Treinos de outro adulto, de…
- **DEC-383** (2026-12-14): **Web-app, Treinos: o rascunho do treino novo é de um membro só.** O rascunho que guarda as séries ajustadas durante a ida à biblioteca (DEC-380) era um só para o módulo: ao trocar de membro ou de conta na mesma aba, as séries montadas para um apareciam no treino novo do outro. O rascunho passa a levar o membro e só…
- **DEC-384** (2026-12-14): **Recuo com confirmação no web e no Android (DEC-372 levada aos outros apps).** Saem as esperas fixas da DEC-379 (0,8 s e 3 s), a espera única de 3 s do Android e os 6 s do rascunho do treino. (1) Depois de um comando aceito, a tela lê de novo com esperas de 1, 2, 4 e 8 s e para na primeira leitura diferente do que…
- **DEC-385** (2026-12-14): **Duas alterações seguidas no mesmo treino: o serviço respondia 500 e a tela mostrava a alteração como salva.** Depois do deploy do PR 146, a jornada 05 inteira passou contra dev em 4 de 5 rodadas; na que falhou, a troca de exercício não tinha sido salva, e numa das que passaram o superset também não (log do serviço…
- **DEC-386** (2026-12-14): **Regressão do recuo do PR 147 no web: a lista aberta logo depois de criar a família ficava em "Você não tem acesso a esta família".** Com o PR 147 em dev, a jornada 03 falhou 2 de 2: "Criar família" escreve a família no contexto da tela na hora, o recuo entendia essa escrita como a leitura que confirma e parava, e…
- **DEC-387** (2026-12-14): **Depois de salvar ou descartar a sessão, a lista de treinos ainda dizia "Treino em andamento".** Achado pela jornada 06 no web contra dev: o comando responde antes de o modelo de leitura sair da sessão, e a lista aberta em seguida lia a sessão como ativa, com "Continuar" para um treino já salvo. Correção, com teste…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-466** (2026-12-14): **Web: o perfil do membro segue a regra do app para leitura que falha.** A leitura do perfil (`QRY-GetMemberProfile`) era a única do app com `retry: false`, sem motivo registrado, desde a primeira versão do módulo. Em dev com a cota de Lambda em 5, uma resposta 5xx do serviço ocupado deixava "Não foi possível carreg…
- **DEC-467** (2026-12-14): **Web, tela do treino: a leitura que confirma uma alteração tem de ser mais nova que a do começo.** Achado da jornada 05 contra dev depois do PR 173 (1 falha em 3 execuções): superset feito e desfeito em seguida, e a troca de exercício seguinte foi salva com o superset de volta. A tela guarda o que salvou até a leit…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-LND-ESPERA-003` | Só o e-mail é obrigatório; o idioma da página é guardado junto. Nenhum outro dado é pedido (nome, idade, família, filhos). |
| `RN-LND-ESPERA-004` | A inscrição é voltada a adultos; a idade mínima e o texto seguem a Política de privacidade (`RNF-PRIV-016`, PQ-050 adiada). |
| `RN-LND-ESPERA-006` | O e-mail é usado só para avisar do lançamento (como e quando, PQ-238). Qualquer outro uso (novidades, pesquisa) exige consentimento separado, que não faz parte desta capacidade. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-001](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-016](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0037](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Texto junto ao campo | cobre | Mockado, Screenshot, E2E | `codigo/apps/landing-page/tests/rf-lnd-espera-003.test.tsx` |
| C02 Público adulto | provável N/A | Mockado, Screenshot, E2E | `codigo/apps/landing-page/tests/rf-lnd-espera-003.test.tsx` |
| C03 Registro do consentimento | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/landing-page/tests/rf-lnd-espera-003.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-LND-ESPERA-003] <título do cenário>`, para `grep -r RF-LND-ESPERA-003 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library), pré-renderização. Onde roda: CI ci-landing-page ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/landing-page run "/^(typecheck|test|lint|build)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-LND-ESPERA-003.md](../../../../06-qualidade/validacoes/06-landing-page/lista-de-espera/RF-LND-ESPERA-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-LND-ESPERA-003 --componentes land`. Cada componente preenche as próprias linhas (`Componente` = `land`), acrescenta a execução e, no fim, `revalidar` e `indice 06-landing-page --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/landing-page.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-LND-ESPERA-003` | `86385bbc359f8033` |
| Cenário | `Público adulto` | `6d0bf0083a8d3cc0` |
| Cenário | `Registro do consentimento` | `f9256be690ea15f8` |
| Cenário | `Texto junto ao campo` | `effcf713955e3f55` |
| RN | `RN-LND-ESPERA-003` | `cb9a1cec4ed05ff3` |
| RN | `RN-LND-ESPERA-004` | `b712bd1242461461` |
| RN | `RN-LND-ESPERA-006` | `2b5bc8276b924747` |
| Contrato | `codigo/contratos/waitlist/commands/ConfirmWaitlistEmail.v1.json` | `5a5bdbac2ef5ac8a` |
| Contrato | `codigo/contratos/waitlist/commands/JoinWaitlist.v1.json` | `0174eefb880ff7a7` |
| Contrato | `codigo/contratos/waitlist/events/WaitlistSignupConfirmed.v1.json` | `efd304fa0e07c537` |
| Tela | `landing-page/EmailListaDeEspera` | `ccf01a8228cd67b2` |
| Tela | `landing-page/LandingInicio` | `cfa6bc12271be298` |
| Tela | `landing-page/LandingListaDeEspera` | `8ed6df55f2c4014b` |
| Componente | `Accordion` | `ceea928c8d42482f` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `b02205848c0fef54` |
| Componente | `ChatBubble` | `67acb76a2d00f116` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `e8dd6477845bc4e8` |
| Componente | `Composer` | `87b07821f778a31d` |
| Componente | `ConfirmCard` | `ea39d622ca63897c` |
| Componente | `ConsentBanner` | `96b2177a2d454a24` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MealCard` | `9641d3c1801d0c47` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SiteFooter` | `71263947a27618fc` |
| Componente | `SiteHeader` | `562c1669c8022c4b` |
| Componente | `StoreBadge` | `bd2addcb7f7bd39d` |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` |
| Fluxo | `landing-page/03-lista-de-espera` | `7db37ef3d05c6532` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- Implementado no commit `e2b9264` (branch `claude/project-thread-c521po`). Módulo real: `waitlist`; o campo "Módulo" acima (`invite-fallback`) veio do padrão do gerador.
- Testes agrupados por capacidade em `codigo/apps/landing-page/tests/rf-lnd-espera.test.tsx` (em vez de um arquivo por RF), cada um chamado `[RF-LND-ESPERA-003] <cenário>`.
- Registro de validação: `06-qualidade/validacoes/06-landing-page/lista-de-espera/RF-LND-ESPERA-003.md`.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-08 | status a fazer → implementada | Claude (thread do projeto) |
| 2026-12-10 | base alterada; status implementada → a atualizar | Componente `Field` (d0756c9f→d52ff7b1); RF `RF-LND-ESPERA-003` (4d0ab38e→86385bbc); Tela `landing-page/EmailListaDeEspera` (0f671f11→ccf01a82); Tela `landing-page/LandingInicio` (31f9e429→ee0f9928); Tela `landing-page/LandingListaDeEspera` (64871ea4→43e2afb4) |
| 2026-12-10 | status a atualizar → implementada |  |
| 2026-12-11 | base alterada; status implementada → a atualizar | Tela `landing-page/LandingInicio` (ee0f9928→cfa6bc12); Tela `landing-page/LandingListaDeEspera` (43e2afb4→8ed6df55) |
| 2026-12-13 | base alterada | Componente `Accordion` (630532d0→ceea928c) |
| 2026-12-16 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589) |
