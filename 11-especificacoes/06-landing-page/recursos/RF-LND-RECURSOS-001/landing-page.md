---
id: ESP-RF-LND-RECURSOS-001-landing-page
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Claude (thread do projeto)
rf: RF-LND-RECURSOS-001
componente: landing-page
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/recursos/historias-de-usuario, 10-revisoes-de-requisitos/06-landing-page]
afeta: [landing-page]
base: 778ff1610cb8d770
atualizado: 2026-12-11
---

# RF-LND-RECURSOS-001 · landing-page — Página de recursos com seções por módulo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-LND-RECURSOS-001](../../../../01-requisitos-funcionais/06-landing-page/capacidades/recursos/historias-de-usuario/README.md#rf-lnd-recursos-001--página-de-recursos-com-seções-por-módulo) · capacidade `recursos` · visão do RF: [README](README.md) · fila: [_por-componente/landing-page.md](../../_por-componente/landing-page.md)

> Como visitante, quero uma página com o detalhe de cada módulo, para entender o que o produto faz antes de instalar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-09) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | LandingRecursos |
| Componentes do design system em `3-aprovado` | ✅ | 17 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-visitante-ate-o-app |

**Pronta.**

## 2. Onde implementar

- **Módulo:** módulo `invite-fallback` em `codigo/apps/landing-page/src/modules/invite-fallback/` (já existe na fundação).
- **Camadas:** `{domain,application,adapters/outbound,adapters/inbound/ui,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/landing-page](../../../../03-arquitetura/02-por-componente/landing-page/README.md) · ficha [04-componentes/landing-page](../../../../04-componentes/landing-page/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [LandingRecursos](../../../../05-design/telas/3-aprovado/landing-page/LandingRecursos/README.md) | `lista-de-espera`, `padrao`, `lojas`, `consentimento`, `en-US` | compact, medium, expanded, large | [LandingRecursos.dc.html](../../../../05-design/telas/3-aprovado/landing-page/LandingRecursos/LandingRecursos.dc.html) | 3-aprovado |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| ChatBubble | [ChatBubble/web-app.md](../../../00-design-system/ChatBubble/web-app.md) | 3-aprovado |
| Chip | [Chip/web-app.md](../../../00-design-system/Chip/web-app.md) | 3-aprovado |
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
| LandingRecursos | `mfp-action-dock` | — | `ActionDock` | ✓ |
| LandingRecursos | `mfp-avatar` | `tone-` | `Avatar` | ✓ |
| LandingRecursos | `mfp-badge` | — | `Badge` | ✓ |
| LandingRecursos | `mfp-banner` | `info`, `success` | `Banner` | ✓ |
| LandingRecursos | `mfp-brand-logo` | — | `BrandLogo` | ✓ |
| LandingRecursos | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| LandingRecursos | `mfp-card` | — | `Card` | ✓ |
| LandingRecursos | `mfp-chat` | — | `Chat` | falta |
| LandingRecursos | `mfp-chat-bubble` | `assistant`, `user` | `ChatBubble` | falta |
| LandingRecursos | `mfp-checkbox` | — | `Checkbox` | ✓ |
| LandingRecursos | `mfp-chip` | — | `Chip` | ✓ |
| LandingRecursos | `mfp-field` | — | `Field` | ✓ |
| LandingRecursos | `mfp-icon-button` | — | `IconButton` | ✓ |
| LandingRecursos | `mfp-link` | — | `Link` | falta |
| LandingRecursos | `mfp-list-item` | — | `ListItem` | ✓ |
| LandingRecursos | `mfp-macro-bar` | — | `MacroBar` | ✓ |
| LandingRecursos | `mfp-macro-legend` | — | `MacroLegend` | falta |
| LandingRecursos | `mfp-meal-card` | — | `MealCard` | falta |
| LandingRecursos | `mfp-progress` | `saude` | `Progress` | falta |
| LandingRecursos | `mfp-progress-label` | — | `ProgressLabel` | falta |
| LandingRecursos | `mfp-segmented` | — | `Segmented` | falta |
| LandingRecursos | `mfp-site-footer` | — | `SiteFooter` | ✓ |
| LandingRecursos | `mfp-site-header` | — | `SiteHeader` | ✓ |
| LandingRecursos | `mfp-store-badge` | — | `StoreBadge` | ✓ |
| LandingRecursos | `mfp-store-badges` | — | `StoreBadges` | ✓ |

Variante no código: prop `variant`/`size`. Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- LandingRecursos: `.lp-page`: min-height 100vh
- LandingRecursos: `.lp-wrap`: max-width calc(1040px + 2 * 24px) · margin-inline auto · padding-inline 16px
- LandingRecursos: `.lp-section`: padding-block 48px
- LandingRecursos: `.lp-h1`: margin 0 · font 600 clamp(40px, 9vw, 76px)/1.02 "Fraunces", Georgia, "Times New Roman", serif
- LandingRecursos: `.lp-h1--page`: font-size clamp(36px, 7vw, 56px) · line-height 1.06
- LandingRecursos: `.lp-h2`: margin 0 · font 600 clamp(30px, 5.4vw, 46px)/1.08 "Fraunces", Georgia, "Times New Roman", serif
- LandingRecursos: `.lp-h3`: margin 0 · font 600 20px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- LandingRecursos: `.lp-lead`: margin 0 · max-width 34em · font 400 18px/1.55 "DM Sans"
- LandingRecursos: `.lp-body`: margin 0 · max-width 60ch · font 400 16px/1.6 "DM Sans"
- LandingRecursos: `.lp-wrap` (min-width: 600px): padding-inline 24px
- LandingRecursos: `.lp-section` (min-width: 840px): padding-block calc(64px + 32px)
- LandingRecursos: `.lp-lead` (min-width: 840px): font-size 20px
- LandingRecursos: `.lp-consent`: max-height calc(100vh - 24px) · border-radius 16px
- LandingRecursos: `.lp-consent__prefs`: gap 8px · margin-top 12px
- LandingRecursos: `.lp-consent` (min-width: 600px): width min(560px, calc(100% - 48px))
- LandingRecursos: `.lp-root .proto-dock--floating`: width min(340px, calc(100% - 32px))
- LandingRecursos: `.lp-phero`: padding-block 40px 32px
- LandingRecursos: `.lp-phero__inner`: gap 20px
- LandingRecursos: `.lp-toc-inline`: gap 8px · margin 0 · padding 0
- LandingRecursos: `.lp-feature`: gap 32px · padding-block 40px
- LandingRecursos: `.lp-feature__text`: gap 16px
- LandingRecursos: `.lp-feature__icon`: width 48px · height 48px · border-radius 999px
- LandingRecursos: `.lp-feature__icon svg`: width 24px · height 24px
- LandingRecursos: `.lp-dl`: margin 0 · gap 16px
- LandingRecursos: `.lp-dl dt`: font 700 17px/1.3 "DM Sans"
- LandingRecursos: `.lp-dl dd`: margin 4px 0 0 · font 400 16px/1.6 "DM Sans" · max-width 60ch
- LandingRecursos: `.lp-feature__sample`: padding 20px · border-radius 28px
- LandingRecursos: `.lp-sample-progress + .lp-sample-progress`: margin-top 16px
- LandingRecursos: `.lp-sample-progress .mfp-text-label`: margin-bottom 6px
- LandingRecursos: `.lp-platforms`: gap 20px · margin 24px 0 0 · padding 0
- LandingRecursos: `.lp-platforms li`: padding-top 16px
- LandingRecursos: `.lp-cta`: gap 12px · margin-top 24px
- LandingRecursos: `.lp-phero` (min-width: 840px): padding-block 64px 48px
- LandingRecursos: `.lp-feature` (min-width: 840px): gap 48px · padding-block 64px
- LandingRecursos: `.lp-waitlist`: width 100% · max-width 560px · margin-top 24px
- LandingRecursos: `.lp-waitlist__row`: gap 8px
- LandingRecursos: `.lp-waitlist__row .mfp-field__input`: min-height 54px
- LandingRecursos: `@supports not (animation-timeline: view())`: max-width 599px) { .lp-root:has(.lp-wl-dock) .mfp-site-footer { padding-bottom: calc(64px + 76px)

**Capturas esperadas** (capturar-web.cjs (página inteira); arquivo `web-<id>-<tamanho>.png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/06-landing-page/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `recursos` | LandingRecursos `lista-de-espera` | compact, large | — |

**Fluxos:** [01-visitante-ate-o-app](../../../../05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-220** (2026-12-13): (DEC-201 a DEC-219 são de outras threads.) **Maestro e Playwright são testes E2E e usam tudo real, sem nenhum mock: 100% caixa preta**, contra a API de dev. Testes automatizados nativos do Android e do iOS (JVM/Roborazzi, swift-snapshot-testing) podem ter dados simulados
- **DEC-224** (2026-12-13): Regra do Playwright e do Maestro: **otimizar os fluxos para cobrir o máximo de cenários possíveis numa única iteração** (jornadas longas e encadeadas, não um fluxo por tela)
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-243** (2026-12-13): No web, o que é só local mora num arquivo `*.local.ts(x)` com um gêmeo `*.release.ts(x)` (que exporta `undefined` ou o vazio). O build de produção troca um pelo outro (`NormalModuleReplacementPlugin` no webpack do web-app; plugin `releaseTwins` em `codigo/apps/scripts/vite-release.ts` na landing e no backoffice), e… _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-244** (2026-12-13): A flag `dev.fakeAdapters` só existe dentro do build local (escolhe entre os perfis memória e completo do `pnpm local:up`): a leitura dela fica no arquivo `*.local` (gancho `useLocalAdapters`), para que o nome nem entre nos bundles. O `@mfp/web-config` recusa `auth.mode "dev"` e qualquer flag `dev.*` em dev e prod. _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-245** (2026-12-13): Módulos web sem serviço recebem em dev e prod um adaptador vazio ou indisponível, nunca o simulado: no web-app, `home`, `foods`, `recipes`, `menu` e `assistant` listam vazio; no backoffice, catálogo e monitoramento do assistente mostram o estado de erro, e o diretório de usuários e famílias fica sem dados até o serv… _(vigente (aprovada pelo responsável em 2026-12-13, cartão de decisão no chat do projeto: "Vazios em dev"))_

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-LND-RECURSOS-001` | Cada módulo apresentado na página inicial tem uma seção na página de recursos, e o "Saiba mais" do cartão leva à âncora dessa seção. |
| `RN-LND-RECURSOS-002` | As âncoras de seção são estáveis entre versões e iguais nos dois idiomas (`#family`, `#nutrition`, `#health-and-fitness`, `#assistant`), para que links externos e da página inicial não quebrem. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/06-landing-page/capacidades/recursos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-LANDING-SEO-001](../../../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md), [RNF-LANDING-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0032](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Estrutura da página | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/landing-page/tests/rf-lnd-recursos-001.test.tsx` |
| C02 Chegada por âncora | cobre | Mockado, Screenshot, E2E | `codigo/apps/landing-page/tests/rf-lnd-recursos-001.test.tsx` |
| C03 Funcionalidade não lançada | provável N/A | Mockado, Screenshot, E2E | `codigo/apps/landing-page/tests/rf-lnd-recursos-001.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-LND-RECURSOS-001] <título do cenário>`, para `grep -r RF-LND-RECURSOS-001 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library), pré-renderização. Onde roda: CI ci-landing-page ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/landing-page typecheck test lint build` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-LND-RECURSOS-001.md](../../../../06-qualidade/validacoes/06-landing-page/recursos/RF-LND-RECURSOS-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-LND-RECURSOS-001 --componentes land`. Cada componente preenche as próprias linhas (`Componente` = `land`), acrescenta a execução e, no fim, `revalidar` e `indice 06-landing-page --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/landing-page.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-LND-RECURSOS-001` | `a8e0bf2d09bd49e9` |
| Cenário | `Chegada por âncora` | `9e089ec3170a7b6f` |
| Cenário | `Estrutura da página` | `8665cbd7ec843929` |
| Cenário | `Funcionalidade não lançada` | `33fec9a5c01e01e5` |
| RN | `RN-LND-RECURSOS-001` | `cda91cd02827d635` |
| RN | `RN-LND-RECURSOS-002` | `d0e436050f551ff2` |
| Tela | `landing-page/LandingRecursos` | `086f2f5a3c1f597a` |
| Componente | `ActionDock` | `8b6041c420c15255` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `b02205848c0fef54` |
| Componente | `ChatBubble` | `67acb76a2d00f116` |
| Componente | `Chip` | `e8dd6477845bc4e8` |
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
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- Implementado no commit `e2b9264` (branch `claude/project-thread-c521po`). Módulo real: `marketing`; o campo "Módulo" acima (`invite-fallback`) veio do padrão do gerador.
- Testes agrupados por capacidade em `codigo/apps/landing-page/tests/rf-lnd-recursos.test.tsx` (em vez de um arquivo por RF), cada um chamado `[RF-LND-RECURSOS-001] <cenário>`.
- Registro de validação: `06-qualidade/validacoes/06-landing-page/recursos/RF-LND-RECURSOS-001.md`.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-08 | status a fazer → implementada | Claude (thread do projeto) |
| 2026-12-10 | base alterada; status implementada → a atualizar | Componente `Field` (d0756c9f→d52ff7b1); Tela `landing-page/LandingRecursos` (41ddf95f→01d85fc0) |
| 2026-12-10 | status a atualizar → implementada |  |
| 2026-12-11 | base alterada; status implementada → a atualizar | Tela `landing-page/LandingRecursos` (01d85fc0→086f2f5a) |
