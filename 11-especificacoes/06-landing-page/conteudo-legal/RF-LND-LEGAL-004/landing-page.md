---
id: ESP-RF-LND-LEGAL-004-landing-page
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Claude (thread do projeto)
rf: RF-LND-LEGAL-004
componente: landing-page
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario, 10-revisoes-de-requisitos/06-landing-page]
afeta: [landing-page]
base: 6ea29030cbba24de
atualizado: 2026-12-11
---

# RF-LND-LEGAL-004 · landing-page — Página pública de exclusão de conta

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-LND-LEGAL-004](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-004--página-pública-de-exclusão-de-conta) · capacidade `conteudo-legal` · visão do RF: [README](README.md) · fila: [_por-componente/landing-page.md](../../_por-componente/landing-page.md)

> Como usuário que quer apagar os meus dados (inclusive quem já desinstalou o app), quero uma página pública que explique como excluir a conta e o que é excluído, para exercer o meu direito sem depender de reinstalar o app.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-09) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | LandingExcluirConta |
| Componentes do design system em `3-aprovado` | ✅ | 8 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-visitante-ate-o-app |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: LND-P-03, LND-P-13 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** módulo `invite-fallback` em `codigo/apps/landing-page/src/modules/invite-fallback/` (já existe na fundação).
- **Camadas:** `{domain,application,adapters/outbound,adapters/inbound/ui,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/landing-page](../../../../03-arquitetura/02-por-componente/landing-page/README.md) · ficha [04-componentes/landing-page](../../../../04-componentes/landing-page/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DeleteUserAccount` | envia (`POST`, com `Idempotency-Key` por tentativa) | [DeleteUserAccount.v1.json](../../../../codigo/contratos/family/commands/DeleteUserAccount.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [LandingExcluirConta](../../../../05-design/telas/3-aprovado/landing-page/LandingExcluirConta/README.md) | `padrao`, `consentimento`, `en-US` | compact, medium, expanded, large | [LandingExcluirConta.dc.html](../../../../05-design/telas/3-aprovado/landing-page/LandingExcluirConta/LandingExcluirConta.dc.html) | 3-aprovado |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| ConsentBanner | [ConsentBanner/web-app.md](../../../00-design-system/ConsentBanner/web-app.md) | 3-aprovado |
| SiteFooter | [SiteFooter/web-app.md](../../../00-design-system/SiteFooter/web-app.md) | 3-aprovado |
| SiteHeader | [SiteHeader/web-app.md](../../../00-design-system/SiteHeader/web-app.md) | 3-aprovado |

**Mapa da tela para React SSG (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| LandingExcluirConta | `mfp-action-dock` | — | `ActionDock` | ✓ |
| LandingExcluirConta | `mfp-banner` | `info`, `warning` | `Banner` | ✓ |
| LandingExcluirConta | `mfp-brand-logo` | — | `BrandLogo` | ✓ |
| LandingExcluirConta | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| LandingExcluirConta | `mfp-card` | — | `Card` | ✓ |
| LandingExcluirConta | `mfp-checkbox` | — | `Checkbox` | ✓ |
| LandingExcluirConta | `mfp-icon-button` | — | `IconButton` | ✓ |
| LandingExcluirConta | `mfp-link` | — | `Link` | falta |
| LandingExcluirConta | `mfp-segmented` | — | `Segmented` | falta |
| LandingExcluirConta | `mfp-site-footer` | — | `SiteFooter` | ✓ |
| LandingExcluirConta | `mfp-site-header` | — | `SiteHeader` | ✓ |

Variante no código: prop `variant`/`size`. Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- LandingExcluirConta: `.lp-page`: min-height 100vh
- LandingExcluirConta: `.lp-wrap`: max-width calc(1040px + 2 * 24px) · margin-inline auto · padding-inline 16px
- LandingExcluirConta: `.lp-section`: padding-block 48px
- LandingExcluirConta: `.lp-h1`: margin 0 · font 600 clamp(40px, 9vw, 76px)/1.02 "Fraunces", Georgia, "Times New Roman", serif
- LandingExcluirConta: `.lp-h1--page`: font-size clamp(36px, 7vw, 56px) · line-height 1.06
- LandingExcluirConta: `.lp-h2`: margin 0 · font 600 clamp(30px, 5.4vw, 46px)/1.08 "Fraunces", Georgia, "Times New Roman", serif
- LandingExcluirConta: `.lp-h3`: margin 0 · font 600 20px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- LandingExcluirConta: `.lp-lead`: margin 0 · max-width 34em · font 400 18px/1.55 "DM Sans"
- LandingExcluirConta: `.lp-body`: margin 0 · max-width 60ch · font 400 16px/1.6 "DM Sans"
- LandingExcluirConta: `.lp-wrap` (min-width: 600px): padding-inline 24px
- LandingExcluirConta: `.lp-section` (min-width: 840px): padding-block calc(64px + 32px)
- LandingExcluirConta: `.lp-lead` (min-width: 840px): font-size 20px
- LandingExcluirConta: `.lp-consent`: max-height calc(100vh - 24px) · border-radius 16px
- LandingExcluirConta: `.lp-consent__prefs`: gap 8px · margin-top 12px
- LandingExcluirConta: `.lp-consent` (min-width: 600px): width min(560px, calc(100% - 48px))
- LandingExcluirConta: `.lp-root .proto-dock--floating`: width min(340px, calc(100% - 32px))
- LandingExcluirConta: `.lp-del`: gap 40px · padding-block 40px 64px
- LandingExcluirConta: `.lp-del__head`: gap 16px · max-width 68ch
- LandingExcluirConta: `.lp-del__block`: gap 16px · max-width 68ch
- LandingExcluirConta: `.lp-del__block h2`: margin 0 · font 600 26px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- LandingExcluirConta: `.lp-steps-v`: margin 0 · padding 0 · gap 16px
- LandingExcluirConta: `.lp-steps-v li`: gap 12px · font 400 17px/1.6 "DM Sans"
- LandingExcluirConta: `.lp-steps-v li::before`: width 40px · height 40px · border-radius 999px · font 600 20px/1 "Fraunces", Georgia, "Times New Roman", serif
- LandingExcluirConta: `.lp-del__two`: gap 16px
- LandingExcluirConta: `.lp-del__two .mfp-card ul`: margin 8px 0 0 · padding-left 1.2em · font 400 15px/1.55 "DM Sans"
- LandingExcluirConta: `.lp-del__two .mfp-card li + li`: margin-top 6px
- LandingExcluirConta: `.lp-del` (min-width: 840px): column-gap 64px · padding-block 64px
- LandingExcluirConta: `.lp-del__two` (min-width: 840px): max-width none
- LandingExcluirConta: `.lp-action-dock`: width 100% · max-width calc(1040px + 2 * 24px) · margin-inline auto
- LandingExcluirConta: `.lp-action-dock` (min-width: 600px): padding-inline 24px

**Capturas esperadas** (capturar-web.cjs (página inteira); arquivo `web-<id>-<tamanho>.png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/06-landing-page/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `excluir-conta` | LandingExcluirConta `padrao` | compact, large | — |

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
| `RN-LND-LEGAL-005` | A página de exclusão de conta é informativa: não coleta dados, não tem formulário e não executa a exclusão. O ato acontece no app ou no `web-app`, autenticado, com reautenticação e confirmação reforçada (`RF-IDF-AUTH-010`). |
| `RN-LND-LEGAL-006` | Os endereços `/privacy/`, `/terms/` e `/delete-account/` (e os equivalentes em pt-BR sob `/pt-br/`, com os mesmos slugs, LND-P-02) são estáveis. Se precisarem mudar, o endereço antigo redireciona de forma permanente. |
| `RN-LND-LEGAL-008` | O que a página de exclusão diz sobre o que é excluído, os prazos e os casos de família e de dependente segue `RN-IDF-AUTH-010`, `RF-IDF-FAMILIA-007` e `RNF-PRIV-006`; mudança nessas regras pede revisão da página. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-006](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-012](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Conteúdo da página | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/landing-page/tests/rf-lnd-legal-004.test.tsx` |
| C02 Excluir pelo navegador | cobre | Mockado, E2E | `codigo/apps/landing-page/tests/rf-lnd-legal-004.test.tsx` |
| C03 A página não exclui nada | provável N/A | Unitário, Mockado, E2E | `codigo/apps/landing-page/tests/rf-lnd-legal-004.test.tsx` |
| C04 Perfil de dependente | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/landing-page/tests/rf-lnd-legal-004.test.tsx` |
| C05 Sem acesso à conta Google | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/landing-page/tests/rf-lnd-legal-004.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-LND-LEGAL-004] <título do cenário>`, para `grep -r RF-LND-LEGAL-004 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library), pré-renderização. Onde roda: CI ci-landing-page ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/landing-page typecheck test lint build` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-LND-LEGAL-004.md](../../../../06-qualidade/validacoes/06-landing-page/conteudo-legal/RF-LND-LEGAL-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-LND-LEGAL-004 --componentes web,land`. Cada componente preenche as próprias linhas (`Componente` = `land`), acrescenta a execução e, no fim, `revalidar` e `indice 06-landing-page --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/landing-page.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-LND-LEGAL-004` | `559264a04a3d4c40` |
| Cenário | `A página não exclui nada` | `5e2e8f950279b7c9` |
| Cenário | `Conteúdo da página` | `0619d077cbf38692` |
| Cenário | `Excluir pelo navegador` | `86b5991e2eb58b53` |
| Cenário | `Perfil de dependente` | `04c9fa99490cb752` |
| Cenário | `Sem acesso à conta Google` | `710bd3e976686cbd` |
| RN | `RN-LND-LEGAL-005` | `989f578b00b4e5f5` |
| RN | `RN-LND-LEGAL-006` | `7a338e9d89ed2470` |
| RN | `RN-LND-LEGAL-008` | `43a7e91d8023d6d7` |
| Contrato | `codigo/contratos/family/commands/DeleteUserAccount.v1.json` | `86061ee1f7bd28de` |
| Tela | `landing-page/LandingExcluirConta` | `cae3d5e20c8bc6d8` |
| Componente | `ActionDock` | `8b6041c420c15255` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `b02205848c0fef54` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `ConsentBanner` | `96b2177a2d454a24` |
| Componente | `SiteFooter` | `71263947a27618fc` |
| Componente | `SiteHeader` | `562c1669c8022c4b` |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- Implementado no commit `e2b9264` (branch `claude/project-thread-c521po`). Módulo real: `marketing`; o campo "Módulo" acima (`invite-fallback`) veio do padrão do gerador.
- Testes agrupados por capacidade em `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` (em vez de um arquivo por RF), cada um chamado `[RF-LND-LEGAL-004] <cenário>`.
- Registro de validação: `06-qualidade/validacoes/06-landing-page/conteudo-legal/RF-LND-LEGAL-004.md`.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-08 | status a fazer → implementada | Claude (thread do projeto) |
| 2026-12-10 | base alterada; status implementada → a atualizar | RF `RF-LND-LEGAL-004` (4bfe1616→559264a0); Tela `landing-page/LandingExcluirConta` (df3d19e2→617fa155) |
| 2026-12-10 | status a atualizar → implementada |  |
| 2026-12-11 | base alterada; status implementada → a atualizar | Tela `landing-page/LandingExcluirConta` (617fa155→cae3d5e2) |
