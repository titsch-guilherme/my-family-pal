---
id: ESP-RF-INI-ATALHO-002-web-app
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Claude, thread Implementar os reqs de início
rf: RF-INI-ATALHO-002
componente: web-app
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/atalhos/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [web-app]
base: e8a459b221ab826f
atualizado: 2026-12-24
---

# RF-INI-ATALHO-002 · web-app — Escolher os atalhos junto com a navegação

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-ATALHO-002](../../../../01-requisitos-funcionais/07-inicio/capacidades/atalhos/historias-de-usuario/README.md#rf-ini-atalho-002--escolher-os-atalhos-junto-com-a-navegação-decidido-em-2026-12-10-app-p-07) · capacidade `atalhos` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

> Como membro, quero escolher os atalhos do Início na mesma tela em que ordeno a navegação, para organizar o acesso às áreas num lugar só.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | NavegacaoPrincipal |
| Componentes do design system em `3-aprovado` | ✅ | 15 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `@mfp/web-app-home` (remote) em `codigo/apps/web-app/modules/home/` (já existe na fundação).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMyPreferences` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateMyPreferences.v1.json](../../../../codigo/contratos/family/commands/UpdateMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-GetMyPreferences` | consulta (`GET`); respeita a consistência eventual | [GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [NavegacaoPrincipal](../../../../05-design/telas/3-aprovado/compartilhado/NavegacaoPrincipal/README.md) | `padrao`, `selo`, `secoes`, `secoesAlimentacao`, `telaInterna`, `comMais`, `maisAberto`, `personalizar`, `personalizarAlterada`, `personalizarAtalhos`, `atalhosLimite`, `restaurar`, `salvo`, `perfilPreferencias`, `dependente` | compact, medium, expanded, large | [NavegacaoPrincipal.dc.html](../../../../05-design/telas/3-aprovado/compartilhado/NavegacaoPrincipal/NavegacaoPrincipal.dc.html) | 3-aprovado |

Tela de outro módulo (`00-compartilhado`), onde ela é revisada e aprovada: o que este RF desenha entra no código da tela que já existe lá, e não numa tela nova.

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| NavegacaoPrincipal | compact | TabBar (inferior) (7 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| NavegacaoPrincipal | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| NavegacaoPrincipal | expanded | NavigationRail (5 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| NavegacaoPrincipal | large | rail expandido (gaveta) (5 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |

- NavegacaoPrincipal: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| Chip | [Chip/web-app.md](../../../00-design-system/Chip/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| ProgressBar | [ProgressBar/web-app.md](../../../00-design-system/ProgressBar/web-app.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/web-app.md](../../../00-design-system/SegmentedControl/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |
| TabBar | [TabBar/web-app.md](../../../00-design-system/TabBar/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| NavegacaoPrincipal | `mfp-action-dock` | `with-tabbar` | `ActionDock` | ✓ |
| NavegacaoPrincipal | `mfp-avatar` | `lg`, `sm`, `tone-`, `tone-1`, `tone-2`, `tone-3`, `tone-4` | `Avatar` | ✓ |
| NavegacaoPrincipal | `mfp-badge` | `info`, `success`, `warning` | `Badge` | ✓ |
| NavegacaoPrincipal | `mfp-banner` | `info` | `Banner` | ✓ |
| NavegacaoPrincipal | `mfp-button` | `block`, `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| NavegacaoPrincipal | `mfp-card` | `danger` | `Card` | ✓ |
| NavegacaoPrincipal | `mfp-checkbox` | — | `Checkbox` | ✓ |
| NavegacaoPrincipal | `mfp-chip` | — | `Chip` | ✓ |
| NavegacaoPrincipal | `mfp-dialog` | — | `Dialog` | ✓ |
| NavegacaoPrincipal | `mfp-empty-state` | — | `EmptyState` | ✓ |
| NavegacaoPrincipal | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| NavegacaoPrincipal | `mfp-list-item` | — | `ListItem` | ✓ |
| NavegacaoPrincipal | `mfp-macro-bar` | — | `MacroBar` | ✓ |
| NavegacaoPrincipal | `mfp-meal-card` | — | `MealCard` | ✓ |
| NavegacaoPrincipal | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| NavegacaoPrincipal | `mfp-progress` | — | `ProgressBar` | ✓ |
| NavegacaoPrincipal | `mfp-segmented` | — | `Segmented` | falta |
| NavegacaoPrincipal | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| NavegacaoPrincipal | `mfp-snackbar` | — | `Snackbar` | ✓ |
| NavegacaoPrincipal | `mfp-tab-bar` | — | `TabBar` | ✓ |
| NavegacaoPrincipal | `mfp-top-bar` | `large` | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- NavegacaoPrincipal: `.nav-reorder`: gap 4px
- NavegacaoPrincipal: `.nav-ld`: gap 24px
- NavegacaoPrincipal: `.tp-section`: width 100%
- NavegacaoPrincipal: `.tp-members`: gap 8px · padding 2px 0 4px
- NavegacaoPrincipal: `.tp-plan`: gap 12px · padding 16px · border-radius 20px
- NavegacaoPrincipal: `.tp-plan__icon`: width 48px · height 48px · border-radius 16px
- NavegacaoPrincipal: `.tp-plan__icon svg`: width 26px · height 26px
- NavegacaoPrincipal: `.tp-plan__text`: min-width 0
- NavegacaoPrincipal: `.tp-plan__name`: margin 0 · font 600 20px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- NavegacaoPrincipal: `.tp-plan__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- NavegacaoPrincipal: `.tp-split`: gap 24px
- NavegacaoPrincipal: `.tp-pane`: gap 12px · min-width 0
- NavegacaoPrincipal: `.tp-days`: gap 10px · margin 0 · padding 0
- NavegacaoPrincipal: `.tp-day`: gap 10px · padding 12px 12px 12px 6px · border 1.5px solid var(--mfp-border-default) · border-radius 16px
- NavegacaoPrincipal: `.tp-handle`: width 20px · height 20px
- NavegacaoPrincipal: `.tp-num`: width 56px · height 56px · border-radius 12px
- NavegacaoPrincipal: `.tp-num small`: font 600 10px/1 "DM Sans"
- NavegacaoPrincipal: `.tp-num strong`: font 600 24px/1 "Fraunces", Georgia, "Times New Roman", serif
- NavegacaoPrincipal: `.tp-day__name`: margin 0 · font 700 16px/1.25 "DM Sans"
- NavegacaoPrincipal: `.tp-day__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- NavegacaoPrincipal: `.tp-day__right`: gap 6px · font 400 12px/1.2 "DM Sans"
- NavegacaoPrincipal: `.tp-dayhead`: gap 12px
- NavegacaoPrincipal: `.tp-dayhead__text`: min-width 0
- NavegacaoPrincipal: `.tp-dayhead h2`: margin 0 · font 600 22px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- NavegacaoPrincipal: `.tp-ex`: margin 0 · padding 0
- NavegacaoPrincipal: `.tp-ex__item`: gap 10px · padding 10px 0
- NavegacaoPrincipal: `.tp-ex__art`: width 52px · height 52px · border-radius 12px
- NavegacaoPrincipal: `.tp-ex__art svg`: width 28px · height 28px
- NavegacaoPrincipal: `.tp-ex__name`: margin 0 · font 700 15px/1.3 "DM Sans"
- NavegacaoPrincipal: `.tp-ex__target`: margin 2px 0 0 · font 400 14px/1.35 "DM Sans"
- NavegacaoPrincipal: `.tp-ss`: margin 6px 0 · padding-left 12px
- NavegacaoPrincipal: `.tp-ss__label`: gap 6px · margin 4px 0 0 · font 700 12px/1.3 "DM Sans"
- NavegacaoPrincipal: `.tp-ss__label svg`: width 14px · height 14px
- NavegacaoPrincipal: `.tp-add`: gap 8px
- NavegacaoPrincipal: `.sx-section`: width 100%
- NavegacaoPrincipal: `.sx-stack`: gap 12px · min-width 0
- NavegacaoPrincipal: `.sx-split`: gap 16px
- NavegacaoPrincipal: `.sx-day`: gap 8px
- NavegacaoPrincipal: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- NavegacaoPrincipal: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- NavegacaoPrincipal: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- NavegacaoPrincipal: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- NavegacaoPrincipal: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- NavegacaoPrincipal: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- NavegacaoPrincipal: `.sx-chips`: gap 8px
- NavegacaoPrincipal: `.sx-row`: gap 12px
- NavegacaoPrincipal: `.sx-fab-space`: height 72px
- NavegacaoPrincipal: `.nav-about`: margin-top 12px
- NavegacaoPrincipal: `.nav-about` (min-width: 840px): margin-top 0

**Capturas esperadas** (capturar-web.cjs (quatro tamanhos); arquivo `web-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/roteiro-de-captura.json`, `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `personalizar-atalhos` | compartilhado/NavegacaoPrincipal `personalizarAtalhos` | compact | — |
| `personalizar-atalhos-limite` | compartilhado/NavegacaoPrincipal `atalhosLimite` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-031** (2026-12-12): A navegação principal e os estados de dados e conexão do `00-compartilhado` têm protótipos próprios (`compartilhado/NavegacaoPrincipal` e `compartilhado/DadosEConexao`, aprovados na rodada r05), que são a referência das specs, da implementação e das capturas desses RFs; as telas do módulo 01 continuam aprovadas sem…
- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-042** (2026-12-12): (Numerada como DEC-042 porque DEC-037 a DEC-041 são do módulo 03.) Fechamento visual do `00-compartilhado`. (1) Exceção de aderência para as capturas novas do PR 47 (selo, seções, dependente, atualizar e sem conexão no iOS), com a mesma causa da DEC-035: o conteúdo de Família ou da área dentro da moldura difere do e… _(vigente; voltou do arquivo em 2026-12-16 (DEC-475))_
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
- **DEC-310** (2026-12-14): Módulo 07: não há tela aprovada do Início do adulto. Desenhar o protótipo `Inicio` em `05-design/telas/1-rascunho/inicio/` a partir do `Main.dc.html` arquivado e do padrão de cartões da InicioDependente (estados família nova, pilha de avisos, nada pendente, cartão com erro, sem conexão, carregando e sem atalhos; qua…
- **DEC-314** (2026-12-14): A auditoria de prontidão (`revisao_requisitos.py auditar`) aceita como "Tela desenhada" uma tela **aprovada de outro módulo** (`05-design/telas/3-aprovado/<outro>/`) cuja linha "Requisitos" cita o RF, em vez de exigir uma cópia da tela no módulo do RF. A tela continua sendo revisada e aprovada no módulo dono; na aud… _(vigente; decidida pelo coordenador, a quem o Guilherme delegou as decisões de ferramenta (2026-12-14 04:38 UTC))_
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
- **DEC-573** (2026-12-17): **O estado `padrao` do protótipo NavegacaoPrincipal fica sem selo;** só o estado `selo` tem convite expirado. As exceções visuais aceitas para as capturas do `padrao` deixam de valer, e essas capturas são refeitas na implementação
- **DEC-577** (2026-12-17): **PR 256: as 23 diferenças visuais do web não são aceitas.** Os protótipos do 00 são atualizados e voltam para aprovação antes do merge, e as três diferenças pequenas (fundo da seção atual na gaveta, largura do botão principal, lugar do membro recém-criado na lista) são corrigidas antes do merge
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-630** (2026-12-17): (Faixa DEC-630 a DEC-639, continuação do módulo 00.) **O Snackbar fica acima do botão principal da tela,** nunca por cima dele
- **DEC-635** (2026-12-17): **Rodada r15 do módulo 00 aprovada, com a pergunta de descarte "Descartar o que você mudou?"** em todas as folhas, para texto digitado e para escolha trocada. Os botões continuam "Continuar editando" e "Descartar". Substitui só a pergunta da DEC-575
- **DEC-644** (2026-12-17): **Aviso ao sair do treino no web com algo ainda sendo salvo.** Cada mudança da sessão aparece na tela na hora e vai ao serviço depois, em fila, e nada da sessão fica no navegador (cr01 SAU-007). Fechar ou recarregar a aba nesse intervalo perdia o que ainda estava na fila. Enquanto houver mudança a caminho, o navegad…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-745** (2026-12-18): **Meta sugerida: o caso "Meta manual" do web fica para o PR do web.** Estende a DEC-070 só ao caso `RF-ALI-MACRO-012` C02 no `web-app`: o PR do serviço muda os contratos da meta sugerida, o portão conta o web como afetado e cobraria a captura do caso, que chega no PR do web (branch `claude/meta-sugerida-web-u09xzi`,…
- **DEC-761** (2026-12-18): **As telas do 01 aprovadas na r27 e na r28 valem nos protótipos de outros módulos que as repetem.** São três pontos. "Personalizar navegação" fica dentro de Preferências (protótipo `Preferencias`, IDF-P-25), e não no fim do próprio perfil. O perfil de outro adulto leva as ações destrutivas para a zona de perigo (`Pe…
- **DEC-901** (2026-12-20): **ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário.** Na saúde, web, Android e iPhone trocam primeiro a janela de 30 s do fim do treino (sessão salva ou descartada, treino em andamento, treino e plano atualizados) pela leitura até a versão; as outras telas da saúde passam depois, uma d…
- **DEC-931** (2026-12-20): **O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web.** A jornada 12 do 03, e também a 01 do 00, falham contra dev com "Não foi possível carregar os membros" logo depois de aceitar um convite. A correção desse defeito está no próprio PR, no gateway da família, e o E2E roda contra o que está publica…
- **DEC-932** (2026-12-20): **O PR 396 entra com o portão bloqueado só pela jornada 12 do 03 no web.** O PR corrige o que a jornada acusa depois do aceite do convite (a tela relê o contexto da conta antes de ir ao Início), e o E2E roda contra o que está publicado, então a jornada só passa depois do merge e do deploy-dev. A exceção vale só para…
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-ATALHO-002` | Os atalhos são escolhidos em **"Personalizar navegação"**, a mesma tela que ordena os destinos (`RN-APP-NAV-013`). A escolha é do membro, vale em todos os aparelhos dele e segue o padrão de preferências do ADR-0042 (vale na hora, sincroniza quando houver conexão). (decidido em 2026-12-10, APP-P-07) |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/atalhos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado), [ADR-0070](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Escolher atalhos | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/web-app/modules/home/tests/rf-ini-atalho-002.test.tsx` |
| C02 Limite de atalhos (decidido em 2026-12-10, INI-P-09) | provável N/A | Unitário, Mockado, E2E | `codigo/apps/web-app/modules/home/tests/rf-ini-atalho-002.test.tsx` |
| C03 Atalhos valem em todos os aparelhos do membro | cobre | Mockado, Screenshot, E2E | `codigo/apps/web-app/modules/home/tests/rf-ini-atalho-002.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-ATALHO-002] <título do cenário>`, para `grep -r RF-INI-ATALHO-002 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-INI-ATALHO-002.md](../../../../06-qualidade/validacoes/07-inicio/atalhos/RF-INI-ATALHO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-ATALHO-002 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-ATALHO-002` | `8ad40eff737e37bd` |
| Cenário | `Atalhos valem em todos os aparelhos do membro` | `0aeae091df476353` |
| Cenário | `Escolher atalhos` | `255f6aeb40b650b8` |
| Cenário | `Limite de atalhos (decidido em 2026-12-10, INI-P-09)` | `e8f479c4f9ffb1c3` |
| RN | `RN-INI-ATALHO-002` | `5d0e6c0755a48835` |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `65b2d559c5fcb304` |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `96b2264f25616812` |
| Tela | `compartilhado/NavegacaoPrincipal` | `80f0209a67f93ed1` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (novo); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (novo) |
| 2026-12-13 | status a fazer → em implementação | Claude, thread Implementar os reqs de início |
| 2026-12-13 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (56712c7e→90f17324); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (06830e86→8326bd9e) |
| 2026-12-13 | status a atualizar → em implementação | Claude, thread Implementar os reqs de início |
| 2026-12-13 | status em implementação → a fazer |  |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (90f17324→0064ea24); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (8326bd9e→63000250) |
| 2026-12-23 | base alterada | Componente `ActionDock` (novo); Componente `Avatar` (novo); Componente `Badge` (novo); Componente `Button` (novo); Componente `Checkbox` (novo); Componente `Chip` (novo); Componente `IconButton` (novo); Componente `ListItem` (novo); Componente `NavigationRail` (novo); Componente `ProgressBar` (novo); Componente `SegmentedControl` (novo); Componente `Sheet` (novo); Componente `Snackbar` (novo); Componente `TabBar` (novo); Componente `TopBar` (novo); Tela `compartilhado/NavegacaoPrincipal` (novo) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f); Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (0064ea24→65b2d559); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (63000250→96b2264f) |
