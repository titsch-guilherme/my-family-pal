---
id: ESP-RF-INI-PAINEL-003-web-app
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Abrir "Hoje" pelo widget do cardápio
rf: RF-INI-PAINEL-003
componente: web-app
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario, 10-revisoes-de-requisitos/07-inicio]
afeta: [web-app]
base: 7768512fd0b7e37e
atualizado: 2027-01-02
---

# RF-INI-PAINEL-003 · web-app — Widget Cardápio de hoje

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-INI-PAINEL-003](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/historias-de-usuario/README.md#rf-ini-painel-003--widget-cardápio-de-hoje) · capacidade `painel-da-familia` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

> Como membro adulto, quero ver as refeições do cardápio de hoje e qual é a próxima, para saber o que a família vai comer.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-02-r16 (2027-01-02) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | InicioPainel |
| Componentes do design system em `3-aprovado` | ✅ | 14 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: INI-P-28 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `@mfp/web-app-painel-da-familia` (remote) em `codigo/apps/web-app/modules/painel-da-familia/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetWeeklyMenu` | consulta (`GET`); respeita a consistência eventual | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [InicioPainel](../../../../05-design/telas/3-aprovado/inicio/InicioPainel/README.md) | `vazio`, `guiaAlimentacao`, `guiaSaude`, `andamento`, `acimaDaMeta`, `treinoEmAndamento`, `feito`, `sequenciaZerada`, `erroSaude`, `semConexao`, `carregando` | compact, medium, expanded, large | [InicioPainel.dc.html](../../../../05-design/telas/3-aprovado/inicio/InicioPainel/InicioPainel.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| InicioPainel | compact | TabBar (inferior) | 1 | 2 colunas | — | o próprio |
| InicioPainel | medium | NavigationRail (2 estado(s) diferem) | 1 | 4 colunas | — | o próprio |
| InicioPainel | expanded | NavigationRail (2 estado(s) diferem) | 1 | 3 colunas | — | o próprio |
| InicioPainel | large | rail expandido (gaveta) | 1 | 3 colunas | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| Composer | [Composer/web-app.md](../../../00-design-system/Composer/web-app.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/web-app.md](../../../00-design-system/EnergySummaryCompact/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/web-app.md](../../../00-design-system/SegmentedControl/web-app.md) | 3-aprovado |
| SetupGuide | [SetupGuide/web-app.md](../../../00-design-system/SetupGuide/web-app.md) | 3-aprovado |
| TabBar | [TabBar/web-app.md](../../../00-design-system/TabBar/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |
| Widget | [Widget/web-app.md](../../../00-design-system/Widget/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| InicioPainel | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3` | `Avatar` | ✓ |
| InicioPainel | `mfp-badge` | `warning` | `Badge` | ✓ |
| InicioPainel | `mfp-banner` | `warning` | `Banner` | ✓ |
| InicioPainel | `mfp-button` | `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| InicioPainel | `mfp-card` | `brand` | `Card` | ✓ |
| InicioPainel | `mfp-composer` | `entry` | `Composer` | ✓ |
| InicioPainel | `mfp-energy-summary-compact` | — | `EnergySummaryCompact` | ✓ |
| InicioPainel | `mfp-icon-button` | `filled` | `IconButton` | ✓ |
| InicioPainel | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| InicioPainel | `mfp-progress` | — | `ProgressBar` | ✓ |
| InicioPainel | `mfp-progress-label` | — | `ProgressLabel` | falta |
| InicioPainel | `mfp-segmented` | — | `Segmented` | falta |
| InicioPainel | `mfp-session-bar` | — | `SessionBar` | ✓ |
| InicioPainel | `mfp-setup-guide` | — | `SetupGuide` | ✓ |
| InicioPainel | `mfp-snackbar` | — | `Snackbar` | ✓ |
| InicioPainel | `mfp-tab-bar` | — | `TabBar` | ✓ |
| InicioPainel | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| InicioPainel | `mfp-widget` | `alimentacao`, `circle`, `done`, `empty`, `off`, `rect`, `saude`, `square`, `streak` | `Widget` | falta |
| InicioPainel | `mfp-widget-area` | — | `WidgetArea` | falta |
| InicioPainel | `mfp-widget-celebrate` | — | `WidgetCelebrate` | falta |
| InicioPainel | `mfp-widget-grid` | — | `WidgetGrid` | ✓ |
| InicioPainel | `mfp-widget-list` | — | `WidgetList` | falta |
| InicioPainel | `mfp-widget-meal` | `next`, `past` | `WidgetMeal` | falta |
| InicioPainel | `mfp-widget-meals` | — | `WidgetMeals` | falta |
| InicioPainel | `mfp-widget-member` | — | `WidgetMember` | falta |
| InicioPainel | `mfp-widget-members` | — | `WidgetMembers` | falta |
| InicioPainel | `mfp-widget-plan` | — | `WidgetPlan` | falta |
| InicioPainel | `mfp-widget-week` | — | `WidgetWeek` | falta |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- InicioPainel: `.pnl-composer`: padding-inline 0
- InicioPainel: `.pnl-skel`: border-radius 28px
- InicioPainel: `.pnl-skel--rect`: height 168px
- InicioPainel: `.pnl-skel--energy`: height 72px
- InicioPainel: `.pnl-energy`: border-radius 28px
- InicioPainel: `.wdg-large .mfp-widget`: min-height 0
- InicioPainel: `.wdg-large .mfp-widget--empty .mfp-widget__label, .wdg-large .mfp-widget .mfp-widget__meta`: max-width none
- InicioPainel: `.wdg-large .mfp-widget__title, .wdg-large .mfp-widget--circle .mfp-widget__title`: font-size 22px
- InicioPainel: `.wdg-large .mfp-widget__value, .wdg-large .mfp-widget--circle .mfp-widget__value`: font-size 40px · line-height 1.1
- InicioPainel: `.wdg-large .mfp-widget__label`: font-size 28px
- InicioPainel: `.wdg-large .mfp-widget__meta, .wdg-large .mfp-widget--circle .mfp-widget__meta`: font-size 25px · line-height 1.3
- InicioPainel: `.wdg-large .mfp-widget--circle`: column-gap 16px · row-gap 0 · max-width none · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 28px
- InicioPainel: `.wdg-large .mfp-widget--circle .mfp-widget__head`: gap 8px · margin-bottom 8px
- InicioPainel: `.wdg-large .mfp-widget--circle .mfp-widget__icon`: width 28px · height 28px
- InicioPainel: `.wdg-large .mfp-widget--circle::before, .wdg-large .mfp-widget--circle.mfp-widget--empty::before`: width 72px · height 72px
- InicioPainel: `.wdg-large .mfp-widget-meal`: font-size 24px
- InicioPainel: `.wdg-large .mfp-widget-list li, .wdg-large .mfp-widget-member__meta`: font-size 24px
- InicioPainel: `.wdg-large .mfp-widget-member__name`: font-size 25px
- InicioPainel: `.wdg-large .mfp-widget-week__day, .wdg-large .mfp-widget-plan__day`: font-size 22px
- InicioPainel: `.wdg-large .mfp-widget .mfp-badge, .wdg-large .mfp-widget .mfp-button`: font-size 24px · height auto
- InicioPainel: `.wdg-large .mfp-widget__head:has(.mfp-badge) .mfp-widget__title`: min-width min-content

**Capturas esperadas** (capturar-web.cjs (quatro tamanhos); arquivo `web-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `painel-vazio` | InicioPainel `vazio` | compact, medium, expanded, large | — |
| `painel-andamento` | InicioPainel `andamento` | compact, medium, expanded, large | — |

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
- **DEC-320** (2026-12-23): **Na família nova, o aviso "Ainda não há cardápio para esta semana" espera o guia.** Enquanto o guia por módulo está na tela e a família nunca teve cardápio, o aviso não entra na pilha: o guia já tem o passo do primeiro cardápio. Ele aparece se a pessoa dispensar o guia, ou numa semana sem cardápio depois do primeir…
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
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-644** (2026-12-17): **Aviso ao sair do treino no web com algo ainda sendo salvo.** Cada mudança da sessão aparece na tela na hora e vai ao serviço depois, em fila, e nada da sessão fica no navegador (cr01 SAU-007). Fechar ou recarregar a aba nesse intervalo perdia o que ainda estava na fila. Enquanto houver mudança a caminho, o navegad…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-901** (2026-12-20): **ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário.** Na saúde, web, Android e iPhone trocam primeiro a janela de 30 s do fim do treino (sessão salva ou descartada, treino em andamento, treino e plano atualizados) pela leitura até a versão; as outras telas da saúde passam depois, uma d…
- **DEC-931** (2026-12-20): **O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web.** A jornada 12 do 03, e também a 01 do 00, falham contra dev com "Não foi possível carregar os membros" logo depois de aceitar um convite. A correção desse defeito está no próprio PR, no gateway da família, e o E2E roda contra o que está publica…
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1257** (2026-12-24): **O web do módulo 08 entra em 5 PRs, e as capturas das telas de Tarefas ficam para o último:** (1) quadro, semana, filtro e busca; (2) formulários, editar e excluir; (3) caixa; (4) estrelas; (5) hábitos e cronômetro. Até o último, o módulo fica escondido em dev e prod (`hiddenModules`), e o portão de código dos PRs…
- **DEC-1265** (2026-12-31): **Os dois textos novos do web de Tarefas entram como propostos.** Aprovados depois pelo Guilherme, sem mudança, na r10 (TAR-P-35). `rewards.membersChanged`: "Os membros desta recompensa mudaram. Confira antes de continuar." ("The members of this reward changed. Check it before you go on."). `reminders.privacy`: "Pri…
- **DEC-1266** (2027-01-01): **Ao sair da conta, o cronômetro para e some do aparelho, sem avisar o fim e sem mudar a tarefa (TAR-P-36), e os outros quatro itens da r11 ficam aprovados.** Correção de um fato: o resumo usado para decidir e a página da rodada diziam que, hoje, o cronômetro continua no web e quem entra depois vê o nome da tarefa.… _(vigente; a parada do cronômetro ao sair da conta (TAR-P-36) foi confirmada pelo Guilherme em 2027-01-01 12:09 UTC (chat do projeto: "Aprovados", em resposta ao resumo das rodadas, que da r11 trazia só ela); os outros quatro itens da r11, que não estavam nesse resumo, foram confirmados por ele em 2027-01-01 14:53 UTC (chat do projeto: "Ok para os 4", em resposta à mensagem do coordenador das 12:36 UTC, que os descrevia em quatro frases: o detalhe com que cada agenda começa, o aviso do fim em qualquer tela do web, a saída da conta sem aviso nem nome da tarefa, e esse caso só com testes automáticos internos). Ele respondeu a essa mensagem, não à página da rodada)_
- **DEC-1267** (2027-01-01): **Tarefas e Calendário visíveis no web-app de dev.** `tasks` e `calendar` saem de `webApp.hiddenModules` de dev: aparecem os dois destinos na navegação e no Início de quem nunca escolheu atalhos. Cumpre a condição da DEC-1257, porque as telas e os serviços do módulo 08 estão na `main`. Entra só depois do reenvio dos… _(vigente; confirmada pelo Guilherme em 2027-01-01 14:56 UTC, só para `dev` (conversa da thread "Finalizar os RFs de Tarefas": "Podem", em resposta a "Tarefas e Calendário podem continuar visíveis em dev?"))_
- **DEC-1269** (2027-01-01): **Com a conexão do Google desligada no ambiente, "Continuar no Google" responde "Google indisponível no momento".** O serviço recusa com um código próprio (`google-not-offered`, 422), separado de quando o Google não responde (`google-unavailable`, 503), e a tela deixa de culpar a conexão da pessoa. O texto é o `shel… _(vigente; aprovada pelo Guilherme em 2027-01-01 16:21 UTC (chat do projeto: "as 4 decisoes aprovadas", em resposta a "Com o Google desligado, a opção continua à vista e avisa que está indisponível"). O resumo que ele respondeu não dizia que o aviso só aparece depois do toque em "Continuar no Google", nem o texto dele: esses detalhes seguem **a revisar**)_
- **DEC-1375** (2026-12-24): **O registro guarda só os módulos vistos, também quando a primeira apresentação é interrompida.** A `RN-ONB-REGISTRO-001` e a `RN-ONB-NOVIDADE-002` valem como aprovadas. O registro não distingue quem parou no meio de quem recebeu um módulo novo, então, ao reabrir, os módulos que faltaram aparecem com a etiqueta "Nov…
- **DEC-1410** (2026-12-24): **Cada módulo decide sozinho se o dado sensível está revelado.** Alimentação e saúde guardam uma cópia da revelação, por membro e operador, que expira junto com os 30 minutos; sem ela, a consulta nem lê o dado. A tela só consulta a saúde depois da revelação e tenta de novo por até 15 segundos enquanto a cópia chega.…
- **DEC-1464** (2026-12-24): **A aprovação de uma ação do MCP fica na própria confirmação da API de gestão, e exige passkey usada depois do pedido.** A prévia de uma ação que pede passkey guarda, por 5 minutos, o cliente, o alvo, o efeito e o motivo; `AdminApproveActionRequest` marca essa confirmação, e só ela, como aprovada. Um login anterior…
- **DEC-1471** (2026-12-28): **O cartão do acesso ao MCP pede só o texto do motivo, e a lista de acessos também busca pela conta.** (1) O painel de liberar e de retirar tem um só campo "Motivo", como no protótipo, mas de texto livre: o protótipo mostra uma lista de motivos prontos. O campo começa com o texto dado para abrir a ficha. O tipo do m…
- **DEC-1473** (2026-12-28): **Três casos de teste do login do MCP do backoffice mudam de camada, sem mudar o comportamento.** A sessão vencida em todos os canais (`RF-BKO-ACESSO-003` C03) vale por testes, sem jornada, porque uma jornada não espera as 8 horas da sessão: o `servico-backoffice` prova o limite com o relógio simulado, e o painel e…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1522** (2026-12-24): **No web, a escolha entre "Tirar foto" e "Escolher da galeria" aparece no celular e no tablet; no computador, o botão abre direto a escolha de arquivo.** O navegador do computador não abre a câmera por essa via: os dois itens fariam a mesma coisa. O teste é o tipo de ponteiro (`pointer: coarse`)
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1565** (2026-12-24): **O alimento do catálogo base que o gerador põe no cardápio entra com o nome no idioma do app.** Estende a DEC-347 ao `CMD-GenerateWeeklyMenu`, que passa a receber `locale` (opcional): sem ele, fica o nome do USDA. A lista de compras copia o nome do cardápio, então segue junto; trocar ou duplicar uma refeição mantém…
- **DEC-1676** (2026-12-24): **Escolhas de desenho das receitas do app, no serviço e no web.** (a) "Do app" é um filtro que liga e desliga ao lado das refeições: as refeições filtram as receitas do app; "Todas" e "Favoritas" voltam às da família. (b) Depois de "Adicionar à família", a pessoa continua na receita do app, e o botão vira "Ver na fa…
- **DEC-1691** (2026-12-24): **`ci-web-app` e `ci-servicos` rodam num job só cada**, no lugar de um job por pacote mais `changes`, `matrix complete` e `resultado`. Rodam os mesmos pacotes e as mesmas checagens, e o job se chama `resultado`. O motivo é a fila do GitHub: 522 jobs à espera em 2026-12-24, 207 deles do `ci-web-app`.
- **DEC-1698** (2026-12-24): **O `RF-INI-ATALHO-001` C03 (Início sem atalhos) fica sem captura no web só nas PRs 1 a 5 do web de tarefas (`DEC-1257`).** É dívida anterior do Início: a PR 1 só dá nome e ícone ao destino Tarefas nos atalhos. O caso já passa em teste de tela e na jornada E2E contra dev. Todos os outros itens do portão continuam va…
- **DEC-1699** (2026-12-24): **O PR 624 entra sem esperar outra CI, com dois conflitos juntados à mão.** A CI ficou toda verde em `d465bfcae`. Depois disso, os PRs 625 e 520 entraram e conflitaram em dois arquivos: `ci-web-app.yml`, que ficou igual ao da `main`, e a lista de exports do `ui-web`, que ficou com as duas linhas. Na junção passaram…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1951** (2026-12-25): **A meta sugerida aceita o gasto em repouso na mesma faixa do perfil de saúde: 500 a 10.000 kcal por dia.** O contrato `CalculateSuggestedMacroTargets.v1` aceitava 800 a 4.000, sem regra que pedisse isso, e a tela aceita e traz preenchido qualquer valor do perfil. Quem tinha 600 ou 5.000 kcal recebia erro com um val…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2134** (2026-12-28): **Em "Recentes", a receita ou o alimento composto registrado com ingredientes ajustados mostra os valores sem o ajuste, na última quantidade.** Registrar por ali grava o item inteiro, porque a RN-ALI-DIARIO-009 guarda só a última quantidade e a medida; a lista passa a dizer o que será gravado. O serviço faz a conta…
- **DEC-2221** (2026-12-27): **A medida de uma porção sem nome se chama "porção" ("serving") em todas as telas da alimentação.** O app não mostra mais "porção padrão": nem no campo "Medida", nem na linha do ingrediente, no detalhe do alimento, no cardápio ou na lista de compras. É o nome que os protótipos aprovados já usam. O catálogo de medida…
- **DEC-2343** (2026-12-28): **Os três textos novos da r41 do módulo 03 em inglês.** `summary.workoutEdited`: "The workout changed after this session started. Nothing was updated."; `goals.updated`: "Goal updated."; `progress.entryDeleted`: "Entry deleted.". Em português, valem os textos da `DEC-2293` e da `DEC-2296`, sem mudança. A rodada r41…
- **DEC-2344** (2026-12-28): **O histórico do membro diz para quais objetivos cada registro conta.** `GetProgressHistory` sem `goalId` devolve `goalIds` em cada registro, campo opcional do contrato: é o que o serviço decidiu ao gravar (`RN-SAU-PROGRESSO-008`), e fica vazio quando o registro não conta para nenhum. Os clientes usam o campo na lis…
- **DEC-2366** (2026-12-28): **Exceção à DEC-933 só para dois PRs do cardápio: o do serviço e o do cardápio no web.** Os dois entram na `main` com um registro a revalidar, o do `RF-ALI-CARDAPIO-014`, no Android e no iPhone; o do serviço, também no web, que o PR do cardápio no web revalida. O mínimo e o triplo do ingrediente flexível mudam o ger…
- **DEC-2367** (2026-12-28): **O cardápio no web e a montagem passo a passo entram num PR só, com cerca de 2.500 linhas de produto (entrou com 3.103), acima da referência de 1.500 da DEC-732.** As telas Gerar, guia, semana vazia e cardápio descartado têm no protótipo aprovado o botão "Montar passo a passo", e o portão cobra o `RF-ALI-CARDAPIO-0…
- **DEC-2388** (2026-12-31): **Com letra de acessibilidade nos apps, os widgets do Início mudam de arranjo para nada ser cortado.** Só nessa faixa (iPhone: `accessibility1` em diante; Android: escala de fonte a partir de 1,5): cada widget ocupa a linha inteira; o circular vira cartão, com o anel ao lado do texto; as refeições de "Cardápio de ho…
- **DEC-2401** (2026-12-28): **O texto dos campos vai para o centro em todas as plataformas que têm o desvio.** O web corrige junto com os protótipos, no componente que os dois dividem. O iPhone foi medido e já está no centro, então não muda; o Android também não
- **DEC-2465** (2026-12-28): **Web, "Conectar outra IA": o que a tela mostra quando falta um texto aprovado.** (1) O app conectado que ainda não fez nenhuma chamada não tem último uso (`lastUsedAt` ausente): a linha mostra só "Conectado em 05/12/2026", a primeira metade de `assistant.mcp.clientMeta`, sem texto novo. (2) Se o navegador recusa a…
- **DEC-2466** (2026-12-28): **Web: a entrada "Conectar outra IA" só aparece com a resposta `granted` do serviço.** Se a leitura de `GetMyMcpAccess` falha, ou o serviço ainda não a tem no ambiente, Conversas fica sem a entrada e sem aviso de erro, porque quem não foi liberado não pode saber que ela existe. Aberta por um endereço antigo, a tela…
- **DEC-2543** (2026-12-28): **O serviço passa a entregar cada gravação às projeções por dois caminhos: o evento publicado direto depois de gravar, e o canal atual (stream e pipe) como garantia.** Opção B da proposta sobre a espera depois de criar a família, para acabar com os atrasos de 13 a 34 s. A ADR-0019 muda antes do código. Começa pela f…
- **DEC-2544** (2026-12-28): **Registrar vários itens de uma vez, ou trocar um item em "Comi o planejado", mostra um aviso só de restrição alimentar, com a lista dos itens, antes de gravar.** O aviso não impede o registro. Texto, desenho e caso de teste vão para o responsável na próxima rodada do 02; até lá, nada muda nos apps. Alternativa recu…
- **DEC-2547** (2026-12-28): **O registro de progresso feito no mesmo dia da criação do objetivo, antes dele, fica fora do histórico do objetivo.** Continua no histórico da medida. É o que o serviço e os três apps já fazem; nada muda. Alternativa recusada: incluí-lo, com dois valores no dia da partida
- **DEC-2603** (2027-01-01): **Uma captura larga do web fica com 94,8%, e o PR 1127 pode entrar com ela.** `web-adicionar-alimento-liquido-large.png` tinha 95,6% na `main`. Caiu porque o menu lateral ganhou "Calendário" (PR 1132) e o protótipo não tem esse item (`DIV-2603`); o PR 1127 não muda a tela. A captura entra em `excecoes_aderencia` com…
- **DEC-2705** (2027-01-01): **Dois comportamentos do web que a r43 não desenhou.** (1) No Diário, "Comi o planejado" fica desativado enquanto o registro daquela refeição ainda está a caminho, para ela não entrar em dobro. (2) Em "Hoje", no domingo, amanhã já está no cardápio da semana seguinte: se só ele não abre, as refeições de hoje ficam na…
- **DEC-2706** (2027-01-02): **O widget "Cardápio de hoje" do Início abre a tela "Hoje" do Cardápio nas três plataformas.** O Android já fazia assim; o web e o iPhone abriam a semana, no dia de hoje. De "Hoje", a seta de voltar leva à semana. O widget vazio segue abrindo o Cardápio, para gerar, e o widget "Cardápio da semana" segue abrindo a se…
- **DEC-2766** (2027-01-01): **O convite pede um toque a mais depois do login quando a versão dos termos em vigor não é a do app.** O `RF-IDF-CONVITE-010` diz que, na volta do login, o convite é aceito sem segundo toque, e isso continua igual quando a versão em vigor é a que o app traz, ou quando a pessoa já tem conta. A diferença só aparece pa…
- **DEC-2770** (2027-01-01): **Em "Ajustar refeição", o que a pessoa muda enquanto o serviço calcula fica por cima da resposta** (DIV-2677). Da resposta vale tudo o que a pessoa não tocou depois do pedido, e as barras continuam livres durante a espera. Alternativa recusada: travar as barras até a resposta, porque a barra travada fica com metade…
- **DEC-2817** (2027-01-01): **O celular conta ao assistente o que não aplicou no treino.** Um command novo, `CMD-ReportSessionAction`, leva `stale` (o treino mudou e nada foi aplicado), `failed` (o aparelho não conseguiu salvar, descartar ou começar) ou `undone` (a pessoa desfez). A parte `session_action` da conversa, que já tinha `stale` e `u…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-INI-PAINEL-004` | **Cardápio de hoje:** as refeições do cardápio do dia na ordem do dia; a próxima, pela janela de `RN-INI-RESUMO-003`, aparece em destaque com o nome do prato; as anteriores aparecem como passadas. O selo "Rascunho" segue `RN-ALI-CARDAPIO-002`. Sem cardápio na semana atual, o widget fica vazio com "Gerar cardápio". Com cardápio, tocar abre a tela "Hoje" do Cardápio (`RF-ALI-CARDAPIO-011`) (decidido em 2027-01-02, INI-P-28, `DEC-2706`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Próxima refeição em destaque | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/web-app/modules/painel-da-familia/tests/rf-ini-painel-003.test.tsx` |
| C02 Cardápio em rascunho | cobre | Unitário, Screenshot | `codigo/apps/web-app/modules/painel-da-familia/tests/rf-ini-painel-003.test.tsx` |
| C03 Semana sem cardápio | provável N/A | Unitário, Screenshot, E2E | `codigo/apps/web-app/modules/painel-da-familia/tests/rf-ini-painel-003.test.tsx` |
| C04 Tocar abre o cardápio de hoje | cobre | Mockado, E2E | `codigo/apps/web-app/modules/painel-da-familia/tests/rf-ini-painel-003.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-INI-PAINEL-003] <título do cenário>`, para `grep -r RF-INI-PAINEL-003 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-INI-PAINEL-003.md](../../../../06-qualidade/validacoes/07-inicio/painel-da-familia/RF-INI-PAINEL-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-INI-PAINEL-003 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-INI-PAINEL-003` | `a2afbadd9713c56d` |
| Cenário | `Cardápio em rascunho` | `bad186b1ab79f565` |
| Cenário | `Próxima refeição em destaque` | `6bc19781538f2a6c` |
| Cenário | `Semana sem cardápio` | `9a3b823647c6b678` |
| Cenário | `Tocar abre o cardápio de hoje` | `b6708feca7390563` |
| RN | `RN-INI-PAINEL-004` | `4c1306a32c5d7e5b` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` |
| Tela | `inicio/InicioPainel` | `99fbdf6f08bd3a49` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Composer` | `87b07821f778a31d` |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Componente | `Widget` | `dd295e73e86eeee8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-22 | base alterada | Tela `inicio/InicioPainel` (90dcdd98→8e4e2073) |
| 2026-12-24 | base alterada | Componente `Widget` (322dbe14→37e87a4e); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (f039e7e4→02a8cf1e) |
| 2027-01-02 | base alterada | Cenário `Tocar abre o cardápio de hoje` (novo); Componente `Widget` (37e87a4e→dd295e73); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (02a8cf1e→a891ebeb); RN `RN-INI-PAINEL-004` (8e2484e5→4c1306a3); Tela `inicio/InicioPainel` (8e4e2073→99fbdf6f) |
| 2027-01-02 | status a fazer → em implementação | Abrir "Hoje" pelo widget do cardápio |
