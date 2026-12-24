---
id: ESP-RF-IA-RECEITA-001-web-app
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Enviar foto e ditar ao assistente
rf: RF-IA-RECEITA-001
componente: web-app
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [web-app]
base: 0f7840d92f3958cf
atualizado: 2026-12-24
---

# RF-IA-RECEITA-001 · web-app — Criar uma receita a partir de foto ou de texto

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-RECEITA-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto/historias-de-usuario/README.md#rf-ia-receita-001--criar-uma-receita-a-partir-de-foto-ou-de-texto) · capacidade `receita-por-foto-ou-texto` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

> Como membro adulto, quero mandar ao assistente a receita que já tenho escrita, para não digitar ingrediente por ingrediente.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Assistente |
| Componentes do design system em `3-aprovado` | ✅ | 20 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-08, IA-P-16, IA-P-19 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `@mfp/web-app-receita-por-foto-ou-texto` (remote) em `codigo/apps/web-app/modules/receita-por-foto-ou-texto/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetConversation` | consulta (`GET`); respeita a consistência eventual | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-ResolvePendingAction` | envia (`POST`, com `Idempotency-Key` por tentativa) | [ResolvePendingAction.v1.json](../../../../codigo/contratos/agent/commands/ResolvePendingAction.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-CreateAttachmentUpload` | envia (`POST`, com `Idempotency-Key` por tentativa) | [CreateAttachmentUpload.v1.json](../../../../codigo/contratos/agent/commands/CreateAttachmentUpload.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-CreateRecipe` | envia (`POST`, com `Idempotency-Key` por tentativa) | [CreateRecipe.v1.json](../../../../codigo/contratos/nutrition/commands/CreateRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Assistente](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/README.md) | `inicio`, `inicio-membro`, `inicio-dependente`, `pensando`, `respondendo`, `interrompida`, `resultado`, `desfeito`, `escolha`, `confirmacao`, `reforcada`, `confirmada`, `cancelada`, `expirada`, `lote`, `so-na-tela`, `sem-permissao`, `convite`, `leitor`, `erro`, `falha-parcial`, `nao-enviada`, `sem-conexao`, `limite`, `pausado`, `pausado-sem-data`, `muitos-pedidos`, `indisponivel`, `longa`, `saude`, `acoes-do-dia`, `plano`, `ajustar`, `plano-ajustado`, `plano-salvo`, `plano-dependente`, `plano-expirado`, `plano-descartado`, `plano-falha`, `plano-recusado`, `refeicao`, `refeicao-marcas`, `refeicao-dependente`, `refeicao-registrada`, `refeicao-falha`, `planejado`, `receita-foto`, `receita`, `receita-pronta`, `receita-salva`, `foto-ilegivel`, `foto-recusada`, `cardapio`, `cardapio-avisos`, `cardapio-recusado`, `retomada`, `cartao-dia`, `cartao-dia-vazio`, `cartao-dia-dependente`, `cartao-cardapio`, `cartao-medida`, `treino-hoje`, `foto-anexada`, `foto-prato`, `foto-embalagem`, `foto-embalagem-web`, `foto-equipamento`, `foto-saude`, `ditando`, `microfone-negado`, `microfone-negado-web`, `avaliada`, `nao-ajudou`, `limite-tentativas`, `proposta-nao-fechou`, `treino-em-andamento`, `treino-sem-plano`, `treino-inicio`, `treino-serie`, `treino-descanso`, `treino-serie-voz`, `treino-serie-desfeita`, `treino-desatualizado`, `treino-fora-do-limite`, `treino-duvida`, `treino-dor`, `treino-quanto-falta`, `treino-troca`, `treino-recolhido`, `treino-ultima`, `treino-confirmar-fim`, `treino-descartar`, `treino-concluido`, `treino-nao-sincronizado`, `treino-sem-conexao`, `treino-parado`, `treino-recolhido-saida`, `treino-dependente` | compact, medium, expanded, large | [Assistente.dc.html](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/Assistente.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Assistente | compact | TabBar (inferior) (18 estado(s) diferem) | 1 | 2 colunas | — | o próprio |
| Assistente | medium | NavigationRail | 1 | 3 colunas | — | o próprio |
| Assistente | expanded | NavigationRail | 1 | 3 colunas | — | o próprio |
| Assistente | large | rail expandido (gaveta) | 1 | 3 colunas | — | o próprio |

- Assistente: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| ChatBubble | [ChatBubble/web-app.md](../../../00-design-system/ChatBubble/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| Chip | [Chip/web-app.md](../../../00-design-system/Chip/web-app.md) | 3-aprovado |
| Composer | [Composer/web-app.md](../../../00-design-system/Composer/web-app.md) | 3-aprovado |
| ConfirmCard | [ConfirmCard/web-app.md](../../../00-design-system/ConfirmCard/web-app.md) | 3-aprovado |
| EmptyState | [EmptyState/web-app.md](../../../00-design-system/EmptyState/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| ProposalCard | [ProposalCard/web-app.md](../../../00-design-system/ProposalCard/web-app.md) | 3-aprovado |
| RestTimer | [RestTimer/web-app.md](../../../00-design-system/RestTimer/web-app.md) | 3-aprovado |
| StatGroup | [StatGroup/web-app.md](../../../00-design-system/StatGroup/web-app.md) | 3-aprovado |
| StepProgress | [StepProgress/web-app.md](../../../00-design-system/StepProgress/web-app.md) | 3-aprovado |
| TabBar | [TabBar/web-app.md](../../../00-design-system/TabBar/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |
| ViewCard | [ViewCard/web-app.md](../../../00-design-system/ViewCard/web-app.md) | 3-aprovado |
| WorkoutCoach | [WorkoutCoach/web-app.md](../../../00-design-system/WorkoutCoach/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Assistente | `mfp-avatar` | `tone-1`, `tone-2`, `tone-4` | `Avatar` | ✓ |
| Assistente | `mfp-badge` | `module-saude`, `success`, `warning` | `Badge` | ✓ |
| Assistente | `mfp-banner` | `info`, `warning` | `Banner` | ✓ |
| Assistente | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| Assistente | `mfp-chat` | — | `Chat` | ✓ |
| Assistente | `mfp-chat-bubble` | `assistant`, `error`, `streaming`, `user` | `ChatBubble` | ✓ |
| Assistente | `mfp-chat-feedback` | — | `ChatFeedback` | ✓ |
| Assistente | `mfp-chat-result` | — | `ChatResult` | ✓ |
| Assistente | `mfp-chat-status` | — | `ChatStatus` | ✓ |
| Assistente | `mfp-checkbox` | — | `Checkbox` | ✓ |
| Assistente | `mfp-chip` | `suggestion` | `Chip` | ✓ |
| Assistente | `mfp-composer` | — | `Composer` | ✓ |
| Assistente | `mfp-confirm-card` | `destructive`, `resolved` | `ConfirmCard` | ✓ |
| Assistente | `mfp-empty-state` | — | `EmptyState` | ✓ |
| Assistente | `mfp-icon-button` | `filled`, `outline`, `tonal` | `IconButton` | ✓ |
| Assistente | `mfp-list-item` | — | `ListItem` | ✓ |
| Assistente | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Assistente | `mfp-proposal-card` | `resolved` | `ProposalCard` | ✓ |
| Assistente | `mfp-rest-timer` | — | `RestTimer` | ✓ |
| Assistente | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Assistente | `mfp-stat` | `accent` | `Stat` | falta |
| Assistente | `mfp-stat-group` | — | `StatGroup` | ✓ |
| Assistente | `mfp-step-progress` | — | `StepProgress` | ✓ |
| Assistente | `mfp-tab-bar` | — | `TabBar` | ✓ |
| Assistente | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| Assistente | `mfp-typing` | — | `Typing` | falta |
| Assistente | `mfp-view-card` | `day-summary`, `exercise-guide`, `measure-trend`, `todays-workout`, `week-menu`, `workout-summary` | `ViewCard` | ✓ |
| Assistente | `mfp-workout-coach` | `collapsed`, `finish`, `idle`, `rest`, `set`, `strip` | `WorkoutCoach` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Assistente: `.sx-card-actions`: gap 8px · margin-top 8px
- Assistente: `.sx-card-actions--end`: margin-top 0
- Assistente: `.sx-choices`: gap 8px · max-width 88%
- Assistente: `.sx-changes`: margin 0 · padding-left 20px · gap 4px · font 400 14px/1.45 "DM Sans"
- Assistente: `.sx-consequence`: margin 0 · font 500 14px/1.45 "DM Sans"
- Assistente: `.sx-resolved`: font 500 13px/1.4 "DM Sans"
- Assistente: `.sx-thumb`: width 112px · height 84px · margin-bottom 8px · border-radius 12px
- Assistente: `.sx-thumb svg`: width 28px · height 28px
- Assistente: `.sx-counter`: margin 0 · padding-inline 8px · font 500 12px/1.3 "DM Sans"
- Assistente: `.sx-note`: margin 0 · font 400 13px/1.45 "DM Sans"
- Assistente: `.sx-stack`: gap 12px · min-width 0
- Assistente: `.sx-list`: margin 0 · padding 0 · border 1px solid var(--mfp-border-default) · border-radius 16px
- Assistente: `.sx-row > .mfp-list-item`: min-width 0
- Assistente: `.mfp-empty-state`: margin-block auto
- Assistente: `.mfp-workout-coach__warning`: min-height 44px
- Assistente: `.sx-thumb--sm`: width 56px · height 44px · margin 0
- Assistente: `.sx-attach`: gap 8px · padding-inline 8px
- Assistente: `.sx-mic`: width 14px · height 14px
- Assistente: `.mfp-composer__input[data-cheio]`: height 144px

**Capturas esperadas** (capturar-web.cjs (quatro tamanhos); arquivo `web-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `assistente-receita-foto` | Assistente `receita-foto` | compact, medium, expanded, large | — |
| `assistente-receita` | Assistente `receita` | compact, medium, expanded, large | — |
| `assistente-receita-pronta` | Assistente `receita-pronta` | compact, medium, expanded, large | — |
| `assistente-receita-salva` | Assistente `receita-salva` | compact, medium, expanded, large | — |
| `assistente-foto-ilegivel` | Assistente `foto-ilegivel` | compact, medium, expanded, large | — |
| `assistente-foto-recusada` | Assistente `foto-recusada` | compact, medium, expanded, large | — |
| `assistente-foto-anexada` | Assistente `foto-anexada` | compact, medium, expanded, large | — |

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
- **DEC-344** (2026-12-18): **Alimentação visível no web-app de prod, antes do G0 do 02.** A pedido do responsável. `foods`, `recipes` e `menu` saem de `webApp.hiddenModules` de prod, os três juntos pelo mesmo motivo da DEC-336 (o Adicionar alimento leva ao cadastro de receita, o diário ao cardápio). O `servico-alimentacao` já estava em prod (…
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
- **DEC-389** (2026-12-14): **Jornada 00 (navegação) revista depois do Início novo e da ADR-0070, e o destino aberto pelo teclado perdia o foco.** A jornada falhava na main desde o PR 134. (1) Conferido contra o requisito: Alimentação na navegação do web de dev é o que `RF-APP-NAV-001` pede (cinco destinos, nessa ordem); o título da tela Iníci…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-466** (2026-12-14): **Web: o perfil do membro segue a regra do app para leitura que falha.** A leitura do perfil (`QRY-GetMemberProfile`) era a única do app com `retry: false`, sem motivo registrado, desde a primeira versão do módulo. Em dev com a cota de Lambda em 5, uma resposta 5xx do serviço ocupado deixava "Não foi possível carreg…
- **DEC-467** (2026-12-14): **Web, tela do treino: a leitura que confirma uma alteração tem de ser mais nova que a do começo.** Achado da jornada 05 contra dev depois do PR 173 (1 falha em 3 execuções): superset feito e desfeito em seguida, e a troca de exercício seguinte foi salva com o superset de volta. A tela guarda o que salvou até a leit…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-578** (2026-12-17): **Dois casos do web ficam adiados até a tela existir:** rascunho do Assistente ao trocar de destino (RF-APP-NAV-003 C02), até a conversa existir no web; destino atual dentro de "Mais" (RF-APP-NAV-010 C05), até o sexto destino
- **DEC-610** (2026-12-17): (Faixa DEC-610 a DEC-629 para a thread do E2E.) **"Pergunte ao assistente" no web sai do E2E até o Assistente existir em dev.** O caso C05 do RF-IDF-SOBRE-006 passa a ser provado no web pelo teste mockado, que toca no botão e confere que o Assistente abre, e pelo screenshot. O web-app de dev esconde o Assistente, en…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-644** (2026-12-17): **Aviso ao sair do treino no web com algo ainda sendo salvo.** Cada mudança da sessão aparece na tela na hora e vai ao serviço depois, em fila, e nada da sessão fica no navegador (cr01 SAU-007). Fechar ou recarregar a aba nesse intervalo perdia o que ainda estava na fila. Enquanto houver mudança a caminho, o navegad…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-745** (2026-12-18): **Meta sugerida: o caso "Meta manual" do web fica para o PR do web.** Estende a DEC-070 só ao caso `RF-ALI-MACRO-012` C02 no `web-app`: o PR do serviço muda os contratos da meta sugerida, o portão conta o web como afetado e cobraria a captura do caso, que chega no PR do web (branch `claude/meta-sugerida-web-u09xzi`,…
- **DEC-901** (2026-12-20): **ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário.** Na saúde, web, Android e iPhone trocam primeiro a janela de 30 s do fim do treino (sessão salva ou descartada, treino em andamento, treino e plano atualizados) pela leitura até a versão; as outras telas da saúde passam depois, uma d…
- **DEC-931** (2026-12-20): **O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web.** A jornada 12 do 03, e também a 01 do 00, falham contra dev com "Não foi possível carregar os membros" logo depois de aceitar um convite. A correção desse defeito está no próprio PR, no gateway da família, e o E2E roda contra o que está publica…
- **DEC-932** (2026-12-20): **O PR 396 entra com o portão bloqueado só pela jornada 12 do 03 no web.** O PR corrige o que a jornada acusa depois do aceite do convite (a tela relê o contexto da conta antes de ir ao Início), e o E2E roda contra o que está publicado, então a jornada só passa depois do merge e do deploy-dev. A exceção vale só para…
- **DEC-945** (2026-12-22): **Aviso de assistente pausado.** A tela mostra a faixa "Assistente pausado" no topo, com a data da volta ou, sem data, o contato do suporte; o campo de mensagem fica desativado e o histórico continua aberto. O app lê `paused` e `pausedUntil` em `QRY-GetAssistantStart`
- **DEC-1000** (2026-12-23): (Faixa DEC-1000 a DEC-1009 da implementação do assistente.) **O administrador vê no máximo 4 sugestões iniciais no assistente, como os outros papéis.** Vale a `RN-IA-CONVERSA-007`. O protótipo, que mostrava 5, perde "Registrar meu peso" para o administrador, como correção mecânica (`DEC-054`)
- **DEC-1003** (2026-12-23): **Em Conversas, no celular, a barra de navegação some; do tablet em diante ela continua.** É uma tela interna do Assistente, com "Voltar", e segue a `RN-APP-NAV-006`. A mesma rodada aprovou, em Assistente, o campo que cresce com a mensagem até 144 px e a opção sem os botões de foto e de ditado, que é a do web-app po…
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1341** (2026-12-24): **O PR 484 recebe a `main` com o portão bloqueado só pela jornada web 07/02, e a revisão dele julga a falha como a da `DIV-379` (a revisar pelo Guilherme).** Em `4338e1da1` o portão deu BLOQUEADO (1): a jornada falhou duas vezes contra dev, publicado em `32d961040`, no passo do objetivo da Marina (esperava 60%, o In…
- **DEC-1375** (2026-12-24): **O registro guarda só os módulos vistos, também quando a primeira apresentação é interrompida.** A `RN-ONB-REGISTRO-001` e a `RN-ONB-NOVIDADE-002` valem como aprovadas. O registro não distingue quem parou no meio de quem recebeu um módulo novo, então, ao reabrir, os módulos que faltaram aparecem com a etiqueta "Nov…
- **DEC-1410** (2026-12-24): **Cada módulo decide sozinho se o dado sensível está revelado.** Alimentação e saúde guardam uma cópia da revelação, por membro e operador, que expira junto com os 30 minutos; sem ela, a consulta nem lê o dado. A tela só consulta a saúde depois da revelação e tenta de novo por até 15 segundos enquanto a cópia chega.… _(vigente, a revisar pelo responsável)_
- **DEC-1464** (2026-12-24): **A aprovação de uma ação do MCP fica na própria confirmação da API de gestão, e exige passkey usada depois do pedido.** A prévia de uma ação que pede passkey guarda, por 5 minutos, o cliente, o alvo, o efeito e o motivo; `AdminApproveActionRequest` marca essa confirmação, e só ela, como aprovada. Um login anterior…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1522** (2026-12-24): **No web, a escolha entre "Tirar foto" e "Escolher da galeria" aparece no celular e no tablet; no computador, o botão abre direto a escolha de arquivo.** O navegador do computador não abre a câmera por essa via: os dois itens fariam a mesma coisa. O teste é o tipo de ponteiro (`pointer: coarse`)
- **DEC-1524** (2026-12-24): O protótipo `Assistente` ganha a versão do web-app onde ela difere dos apps, antes de a tela entrar na `main`. Para a foto de embalagem, `foto-embalagem-web`: sem "Abrir leitor", com a sugestão de buscar o alimento pelo nome (`RF-IA-CONVERSA-010` C03, ADR-0048). A thread levou à mesma rodada (r16) o caso igual do di…
- **DEC-1534** (2026-12-24): **Duas telas do treino no web, abaixo de 95% por motivos diferentes.** (1) `treino-sem-conexao`: sem exceção; o protótipo ganha a versão do web, com "Registrar série" desligado e "Sem conexão. Não consigo registrar agora." no lugar de "Como fazer" e "Pular" (`RN-IA-TREINO-014`), e volta para o responsável na rodada…
- **DEC-1536** (2026-12-24): **O aviso de carga máxima do assistente diz 999 kg, na unidade de cada pessoa:** "A carga vai até 999 kg" ou "2.202,4 lb". O texto deixa de escrever a unidade, que vai no parâmetro; contratos, dados de exemplo e protótipo do 04 passam de 1.000 para 999 kg
- **DEC-1651** (2026-12-24): **Assistente visível no web-app de dev, antes de o modelo responder.** A pedido do responsável. `assistant` sai de `webApp.hiddenModules` de dev: aparecem o destino Assistente, o campo e o passo dele no Início e o grupo dele nas perguntas frequentes. O Bedrock segue bloqueado pela AWS na conta `mfp-dev`; até a AWS l…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-RECEITA-001` | **Entradas aceitas:** texto colado na conversa (até 2.000 caracteres por mensagem, `RN-IA-CONVERSA-015`) e uma foto por pedido (JPEG, PNG ou HEIC, até 10 MB). Link de site não é aberto. Uma receita por pedido. |
| `RN-IA-RECEITA-002` | **A foto entra por botão:** a câmera e a galeria só abrem pelo toque em "Escolher foto" (`RN-IA-CONVERSA-011`). No web-app, o botão abre o seletor de arquivos. |
| `RN-IA-RECEITA-003` | **Só ingredientes do catálogo:** cada ingrediente é ligado a um alimento do catálogo da família ou base, com medida e quantidade (`RN-ALI-RECEITA-003`). Ingrediente sem correspondência fica marcado e impede salvar; o assistente oferece trocar por outro alimento, cadastrar o alimento (`create_food`) ou remover. Ingrediente sem quantidade fica fora dos macros e também precisa ser resolvido ou removido. |
| `RN-IA-RECEITA-004` | **Macros são do serviço:** calculados pela soma dos ingredientes (`RN-ALI-RECEITA-004`). O modelo não informa calorias nem macros, mesmo que o texto original traga esses números. |
| `RN-IA-RECEITA-005` | **Proposta e salvamento:** nada é salvo antes do toque em "Salvar receita". A proposta vale 30 minutos e segue `RN-IA-PLANOS-006`. Salvar usa `CMD-CreateRecipe`, com as validações da tela (`RN-ALI-RECEITA-002`): nome, porções de 1 a 50, tempo de 1 a 600 minutos, ao menos uma refeição e um ingrediente. Só adultos criam receitas (`RN-ALI-RECEITA-001`). |
| `RN-IA-RECEITA-006` | **A foto não é guardada:** ela é enviada para um armazenamento temporário do usuário, lida uma vez pelo modelo e apagada em seguida; some em no máximo 24 horas mesmo se algo falhar (ADR-0055). A conversa guarda o texto da proposta, não a imagem. Fotos de pessoas ou documentos não são descritas: se não há receita legível, o assistente só diz que não conseguiu ler. |
| `RN-IA-RECEITA-007` | **Conteúdo não é instrução:** o texto colado e o que estiver escrito na foto são dados. Frases ali que pareçam ordens não geram nenhuma outra ação (`RN-IA-LIMITES-011`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-PRIV-003](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-SEG-014](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0054](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico.md) (aprovado), [ADR-0055](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0055-fotos-enviadas-ao-assistente-com-processamento-efemero.md) (aprovado), [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Texto colado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C02 Escolher a foto | cobre | Mockado, Screenshot, E2E | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C03 Foto de uma receita escrita | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C04 Ingrediente ligado ao catálogo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C05 Ingrediente não encontrado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C06 Quantidade ilegível ou ausente | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C07 Salvar | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C08 Foto que não é receita | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C09 Foto não é guardada | provável N/A | Mockado, Screenshot, E2E | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C10 Arquivo não aceito | provável N/A | Mockado, E2E | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C11 Link de site | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |
| C12 Dependente com conta | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/receita-por-foto-ou-texto/tests/rf-ia-receita-001.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-RECEITA-001] <título do cenário>`, para `grep -r RF-IA-RECEITA-001 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-RECEITA-001.md](../../../../06-qualidade/validacoes/04-assistente-ia/receita-por-foto-ou-texto/RF-IA-RECEITA-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-RECEITA-001 --componentes ali,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-RECEITA-001` | `4c9fd87183a5c6b6` |
| Cenário | `Arquivo não aceito` | `8cf6febf03dd05e6` |
| Cenário | `Dependente com conta` | `b956ed4df3dd031f` |
| Cenário | `Escolher a foto` | `5ce10fee0d049dde` |
| Cenário | `Foto de uma receita escrita` | `f7b9d658f23ee5ac` |
| Cenário | `Foto não é guardada` | `ab89031ac2233e70` |
| Cenário | `Foto que não é receita` | `450cd9cfba3f6bfc` |
| Cenário | `Ingrediente ligado ao catálogo` | `caac6e7ff68abc11` |
| Cenário | `Ingrediente não encontrado` | `a1da7bab8306e676` |
| Cenário | `Link de site` | `e90f328e9383c8d9` |
| Cenário | `Quantidade ilegível ou ausente` | `4357412a957f47d0` |
| Cenário | `Salvar` | `b4403cde3886535e` |
| Cenário | `Texto colado` | `d039e11bf451e1d5` |
| RN | `RN-IA-RECEITA-001` | `123d483ac793e286` |
| RN | `RN-IA-RECEITA-002` | `41c11a041acdd5b1` |
| RN | `RN-IA-RECEITA-003` | `5808b95be3444fbc` |
| RN | `RN-IA-RECEITA-004` | `b96137fe3f1f73b7` |
| RN | `RN-IA-RECEITA-005` | `0ca22f1f5f14b1a1` |
| RN | `RN-IA-RECEITA-006` | `59eb1dc37c1cf03e` |
| RN | `RN-IA-RECEITA-007` | `03eed049f53cdf12` |
| Contrato | `codigo/contratos/agent/commands/CreateAttachmentUpload.v1.json` | `53b24ea1ffeb9ff6` |
| Contrato | `codigo/contratos/agent/commands/ResolvePendingAction.v1.json` | `774efa688466f33a` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `7a7d205e10a6f4ef` |
| Contrato | `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` | `75b812f8f64a3f74` |
| Tela | `assistente-ia/Assistente` | `532708e7e2673885` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `ChatBubble` | `67acb76a2d00f116` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `Composer` | `87b07821f778a31d` |
| Componente | `ConfirmCard` | `ea39d622ca63897c` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProposalCard` | `13e998fd1685dcf7` |
| Componente | `RestTimer` | `863e1849bde4e57a` |
| Componente | `StatGroup` | `cc5cce7564c42049` |
| Componente | `StepProgress` | `31f512198ce7e7a4` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Componente | `ViewCard` | `afaced133da0ed21` |
| Componente | `WorkoutCoach` | `9185ee181e1e1f1e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (3fa8c3a3→6b54d36f); Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (7ec318fb→14214927); Tela `assistente-ia/Assistente` (0bbfe71b→ca973703) |
| 2026-12-13 | base alterada | Componente `Checkbox` (novo); Componente `RestTimer` (novo); Componente `StatGroup` (novo); Componente `StepProgress` (novo); Componente `ViewCard` (novo); Componente `WorkoutCoach` (novo); Contrato `codigo/contratos/agent/commands/CreateAttachmentUpload.v1.json` (f19becb3→53b24ea1); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6b54d36f→70963a04); RF `RF-IA-RECEITA-001` (e5dd1e49→ff4484ce); Tela `assistente-ia/Assistente` (ca973703→2fe5177e) |
| 2026-12-13 | base alterada | RF `RF-IA-RECEITA-001` (ff4484ce→4c9fd871) |
| 2026-12-13 | base alterada | Tela `assistente-ia/Assistente` (2fe5177e→4fb9a3bb) |
| 2026-12-13 | base alterada | Componente `WorkoutCoach` (6fdf5e5c→9185ee18); Tela `assistente-ia/Assistente` (4fb9a3bb→0bc9a1af) |
| 2026-12-13 | base alterada | Componente `NavigationRail` (1ef68b25→4feab192) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (70963a04→6081e6d6) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4); Componente `RestTimer` (14d6d037→863e1849); Componente `StepProgress` (84ba4408→31f51219) |
| 2026-12-22 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Tela `assistente-ia/Assistente` (0bc9a1af→4eeb0ef7) |
| 2026-12-23 | base alterada | Tela `assistente-ia/Assistente` (4eeb0ef7→4291e92c) |
| 2026-12-24 | base alterada | Tela `assistente-ia/Assistente` (4291e92c→cb461d76) |
| 2026-12-24 | status a fazer → em implementação | Enviar foto e ditar ao assistente |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (14214927→75b812f8); Tela `assistente-ia/Assistente` (cb461d76→d9702e49) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6081e6d6→7a7d205e); Tela `assistente-ia/Assistente` (d9702e49→532708e7) |
