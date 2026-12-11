---
id: ESP-RF-LND-ESPERA-003-landing-page
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Claude (thread do projeto)
rf: RF-LND-ESPERA-003
componente: landing-page
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario, 10-revisoes-de-requisitos/06-landing-page]
afeta: [landing-page]
base: 5a17bf4bc91cc38f
atualizado: 2026-12-10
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
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | EmailListaDeEspera, LandingInicio, LandingListaDeEspera |
| Componentes do design system em `3-aprovado` | ✅ | 21 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-visitante-ate-o-app, 03-lista-de-espera |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Pronta.**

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
| [EmailListaDeEspera](../../../../05-design/telas/3-aprovado/landing-page/EmailListaDeEspera/README.md) | `confirmacao`, `confirmacao` | compact, medium, expanded, large | [EmailListaDeEspera.dc.html](../../../../05-design/telas/3-aprovado/landing-page/EmailListaDeEspera/EmailListaDeEspera.dc.html) | 3-aprovado |
| [LandingInicio](../../../../05-design/telas/2-em-revisao/landing-page/LandingInicio/README.md) | `lojas`, `consentimento`, `preferencias`, `recusado` | compact, medium, expanded, large | [LandingInicio.dc.html](../../../../05-design/telas/2-em-revisao/landing-page/LandingInicio/LandingInicio.dc.html) | 3-aprovado |
| [LandingListaDeEspera](../../../../05-design/telas/2-em-revisao/landing-page/LandingListaDeEspera/README.md) | `confirmado`, `erro`, `lancado`, `confirmado` | compact, medium, expanded, large | [LandingListaDeEspera.dc.html](../../../../05-design/telas/2-em-revisao/landing-page/LandingListaDeEspera/LandingListaDeEspera.dc.html) | 3-aprovado |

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

**Fluxos:** [01-visitante-ate-o-app](../../../../05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/README.md), [03-lista-de-espera](../../../../05-design/fluxos/3-aprovado/landing-page/03-lista-de-espera/README.md).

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

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Texto junto ao campo | cobre | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-espera-003.test.tsx` |
| C02 Público adulto | provável N/A | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-espera-003.test.tsx` |
| C03 Registro do consentimento | cobre | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-espera-003.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-LND-ESPERA-003] <título do cenário>`, para `grep -r RF-LND-ESPERA-003 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library), pré-renderização. Onde roda: CI ci-landing-page ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm --filter @mfp/landing-page typecheck test lint build` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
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
| Tela | `landing-page/LandingInicio` | `ee0f9928865469c4` |
| Tela | `landing-page/LandingListaDeEspera` | `43e2afb4d9dc8d48` |
| Componente | `Accordion` | `630532d0a271b2d3` |
| Componente | `ActionDock` | `8b6041c420c15255` |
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
