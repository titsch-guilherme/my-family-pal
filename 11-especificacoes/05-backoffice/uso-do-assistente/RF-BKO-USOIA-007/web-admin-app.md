---
id: ESP-RF-BKO-USOIA-007-web-admin-app
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-USOIA-007
componente: web-admin-app
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [web-admin-app]
base: 12d431eb39f98be3
atualizado: 2026-12-28
---

# RF-BKO-USOIA-007 · web-admin-app — Pausar e retomar o assistente de uma pessoa ou de uma família

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-USOIA-007](../../../../01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario/README.md#rf-bko-usoia-007--pausar-e-retomar-o-assistente-de-uma-pessoa-ou-de-uma-família) · capacidade `uso-do-assistente` · visão do RF: [README](README.md) · fila: [_por-componente/web-admin-app.md](../../_por-componente/web-admin-app.md)

> Como administrador da plataforma, quero pausar o assistente de uma pessoa ou de uma família, com motivo e prazo, para conter abuso, custo fora da curva ou um incidente sem desligar o assistente de todo mundo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-14-r05 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | FichaFamilia, UsoDoAssistente |
| Componentes do design system em `3-aprovado` | ✅ | 14 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** módulo `uso-do-assistente` em `codigo/apps/web-admin-app/src/modules/uso-do-assistente/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-admin-app](../../../../03-arquitetura/02-por-componente/web-admin-app/README.md) · ficha [04-componentes/web-admin-app](../../../../04-componentes/web-admin-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminListAssistantControls` | consulta (`GET`); respeita a consistência eventual | [AdminListAssistantControls.v1.json](../../../../codigo/contratos/agent/admin/queries/AdminListAssistantControls.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminSuspendAssistant` | envia (`POST`, com `Idempotency-Key` por tentativa) | [AdminSuspendAssistant.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminSuspendAssistant.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminResumeAssistant` | envia (`POST`, com `Idempotency-Key` por tentativa) | [AdminResumeAssistant.v1.json](../../../../codigo/contratos/agent/admin/commands/AdminResumeAssistant.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [FichaFamilia](../../../../05-design/telas/3-aprovado/backoffice/FichaFamilia/README.md) | `ficha`, `motivo`, `semAdministrador`, `membro`, `revelar`, `revelado`, `dependente`, `bloquearFamilia`, `bloqueada`, `promover`, `promovida`, `cancelarConvite`, `remover`, `excecaoTeto`, `comExcecao`, `leitura`, `pausarAssistente`, `assistentePausado`, `pausaPessoa`, `retomarAssistente`, `pausaSuporte`, `excecaoSemData`, `removerExcecao`, `excecaoRemovida`, `duasPausas`, `retomarQuem` | compact, medium, expanded, large | [FichaFamilia.dc.html](../../../../05-design/telas/3-aprovado/backoffice/FichaFamilia/FichaFamilia.dc.html) | 3-aprovado |
| [UsoDoAssistente](../../../../05-design/telas/3-aprovado/backoffice/UsoDoAssistente/README.md) | `painel`, `config`, `impacto`, `impactoSobe`, `impactoLimite`, `foraDaFaixa`, `salvo`, `configLeitura`, `familias`, `mcp`, `mcpHistorico`, `mcpVazio`, `pausas`, `alerta`, `confirmacoes`, `exigirConfirmacao`, `confirmacaoExigida`, `retirarExigencia` | compact, medium, expanded, large | [UsoDoAssistente.dc.html](../../../../05-design/telas/3-aprovado/backoffice/UsoDoAssistente/UsoDoAssistente.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| FichaFamilia | compact | NavigationRail | 1 | — | — | o próprio |
| FichaFamilia | medium | NavigationRail | 1 | 2 colunas | — | o próprio |
| FichaFamilia | expanded | NavigationRail | 1 | 2 colunas | — | o próprio |
| FichaFamilia | large | rail expandido (gaveta) (1 estado(s) diferem) | 2 (lado a lado) | 2 colunas | — | o próprio |
| UsoDoAssistente | compact | NavigationRail | 1 | — | — | o próprio |
| UsoDoAssistente | medium | NavigationRail | 1 | 4 colunas | — | o próprio |
| UsoDoAssistente | expanded | NavigationRail | 1 | 4 colunas | — | o próprio |
| UsoDoAssistente | large | rail expandido (gaveta) | 1 | 4 colunas | — | o próprio |

- FichaFamilia: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| DataTable | [DataTable/web-app.md](../../../00-design-system/DataTable/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| InlineConfirm | [InlineConfirm/web-app.md](../../../00-design-system/InlineConfirm/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| ProgressBar | [ProgressBar/web-app.md](../../../00-design-system/ProgressBar/web-app.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/web-app.md](../../../00-design-system/SegmentedControl/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |
| StatGroup | [StatGroup/web-app.md](../../../00-design-system/StatGroup/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui, backoffice)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| FichaFamilia | `mfp-badge` | `danger`, `info`, `success`, `warning` | `Badge` | ✓ |
| FichaFamilia | `mfp-banner` | `danger`, `warning` | `Banner` | ✓ |
| FichaFamilia | `mfp-button` | `danger`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| FichaFamilia | `mfp-card` | — | `Card` | ✓ |
| FichaFamilia | `mfp-checkbox` | `card` | `Checkbox` | ✓ |
| FichaFamilia | `mfp-data-table` | `compact` | `DataTable` | falta |
| FichaFamilia | `mfp-date-field` | — | `DateField` | ✓ |
| FichaFamilia | `mfp-dialog` | — | `Dialog` | ✓ |
| FichaFamilia | `mfp-field` | `unit` | `Field` | ✓ |
| FichaFamilia | `mfp-inline-confirm` | `danger`, `end` | `InlineConfirm` | falta |
| FichaFamilia | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| FichaFamilia | `mfp-progress` | `assistente` | `ProgressBar` | ✓ |
| FichaFamilia | `mfp-progress-label` | — | `ProgressLabel` | falta |
| FichaFamilia | `mfp-segmented` | — | `Segmented` | falta |
| FichaFamilia | `mfp-snackbar` | — | `Snackbar` | ✓ |
| FichaFamilia | `mfp-top-bar` | — | `TopBar` | ✓ |
| UsoDoAssistente | `mfp-badge` | `info`, `success`, `warning` | `Badge` | ✓ |
| UsoDoAssistente | `mfp-banner` | `info`, `warning` | `Banner` | ✓ |
| UsoDoAssistente | `mfp-button` | `outline`, `primary`, `sm`, `text` | `Button` | ✓ |
| UsoDoAssistente | `mfp-card` | — | `Card` | ✓ |
| UsoDoAssistente | `mfp-checkbox` | `card` | `Checkbox` | ✓ |
| UsoDoAssistente | `mfp-data-table` | `compact` | `DataTable` | falta |
| UsoDoAssistente | `mfp-date-field` | — | `DateField` | ✓ |
| UsoDoAssistente | `mfp-dialog` | — | `Dialog` | ✓ |
| UsoDoAssistente | `mfp-empty-state` | — | `EmptyState` | ✓ |
| UsoDoAssistente | `mfp-field` | `error`, `unit` | `Field` | ✓ |
| UsoDoAssistente | `mfp-inline-confirm` | — | `InlineConfirm` | falta |
| UsoDoAssistente | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| UsoDoAssistente | `mfp-progress` | — | `ProgressBar` | ✓ |
| UsoDoAssistente | `mfp-progress-label` | — | `ProgressLabel` | falta |
| UsoDoAssistente | `mfp-segmented` | — | `Segmented` | falta |
| UsoDoAssistente | `mfp-snackbar` | — | `Snackbar` | ✓ |
| UsoDoAssistente | `mfp-stat` | — | `Stat` | falta |
| UsoDoAssistente | `mfp-stat-group` | — | `StatGroup` | ✓ |
| UsoDoAssistente | `mfp-tabs` | — | `Tabs` | falta |
| UsoDoAssistente | `mfp-top-bar` | — | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-182** (2026-12-14): Os pontos 1 a 3 do catálogo administrativo do backoffice (um arquivo com uma seção por serviço; funções próprias para operadores, clientes conectados e trilha em `/api/backoffice/v1`; espelho gerado do contrato público) ficam aprovados como decisão de arquitetura. Como o ADR-0061 está aprovado e não se edita, eles v…
- **DEC-243** (2026-12-13): No web, o que é só local mora num arquivo `*.local.ts(x)` com um gêmeo `*.release.ts(x)` (que exporta `undefined` ou o vazio). O build de produção troca um pelo outro (`NormalModuleReplacementPlugin` no webpack do web-app; plugin `releaseTwins` em `codigo/apps/scripts/vite-release.ts` na landing e no backoffice), e… _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-245** (2026-12-13): Módulos web sem serviço recebem em dev e prod um adaptador vazio ou indisponível, nunca o simulado: no web-app, `home`, `foods`, `recipes`, `menu` e `assistant` listam vazio; no backoffice, catálogo e monitoramento do assistente mostram o estado de erro, e o diretório de usuários e famílias fica sem dados até o serv… _(vigente (aprovada pelo responsável em 2026-12-13, cartão de decisão no chat do projeto: "Vazios em dev"))_
- **DEC-437** (2026-12-14): **Contratos administrativos do 05: dado pessoal fora da URL, promover só promove, motivo condicional e papéis sem repetição (code review cr01, BKO-007, -009, -011, -012).** (1) BKO-007: o `term` das buscas e o `reason` das queries vão no cabeçalho `X-Mfp-Admin-Params` (JSON em base64url, mesmas regras de `params`),… _(vigente; rodada 05 r04 aprovada pelo Guilherme em 2026-12-14 13:39 UTC ("Pode aprovar de 1 a 4"))_
- **DEC-500** (2026-12-14): (Faixa DEC-500 a DEC-509 para os controles de plataforma do assistente.) **As ideias do post da Netflix sobre isolar, observar e controlar agentes entram nos requisitos e na arquitetura do assistente como proposta.** Pedido do responsável na thread: "vamos ajustar as ADRs RF e RNF com essas sugestões". Entram: (1) o… _(vigente (ADR-0072, RF-IA-CONVERSA-018 e RF-BKO-USOIA-007 e -008 aprovados em 2026-12-14 nas rodadas 04 r07 e 05 r05; os RNF novos seguem `proposto`))_
- **DEC-940** (2026-12-22): **Haverá um serviço de MCP também para membros, com acesso liberado membro a membro pelo operador, no backoffice.** (Faixa DEC-940 a DEC-949 do MCP para membros.) O acesso nasce desligado para todos, e o administrador da família não consegue ligar. Muda a decisão de ter MCP só para o backoffice
- **DEC-944** (2026-12-22): **Onde o MCP para membros aparece.** Para o membro liberado, a entrada "Conectar outra IA" fica em Conversas, abaixo de "Ações do assistente". Para a equipe, liberar e retirar ficam num cartão da ficha do usuário, e a lista de liberados é uma aba em "Uso do assistente", que Suporte e Leitura também consultam
- **DEC-1012** (2026-12-23): **O pool dos operadores começa só em dev e com o domínio de prefixo do Cognito** (`mfp-dev-backoffice.auth.us-east-1.amazoncognito.com`), porque o domínio próprio `auth.admin.<ambiente>` depende do CloudFront, ainda bloqueado na conta. A passkey fica presa ao domínio: na troca para o domínio próprio, cada operador c…
- **DEC-1013** (2026-12-23): **As funções próprias do backoffice ficam no `servico-backoffice`, um pacote com duas Lambdas.** Uma atende os commands e pode mudar o pool; a outra atende as queries e só lê. Não há projeção nem outbox: o dado é o próprio pool do Cognito, lido em toda chamada, para o papel novo e a desativação valerem na hora. A ta…
- **DEC-1014** (2026-12-23): **A trilha do backoffice começa numa tabela da conta do ambiente** (`mfp-<env>-backoffice-audit`), em que as funções só podem acrescentar registros, com 2 anos de retenção. Quem administra a conta ainda consegue apagá-la, então ela não cumpre a imutabilidade do `RN-BKO-AUDIT-004`. O backoffice não vai a prod antes d…
- **DEC-1018** (2026-12-24): **Convidar de novo o e-mail de um operador desativado o reativa.** A tabela de estados aprovada prevê a volta por "novo convite", e não havia operação para isso. O `AdminInviteOperator` serve aos dois casos, sem contrato novo: a conta volta com o mesmo `operatorId` e histórico, com o nome e o papel do convite, e cad…
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1212** (2026-12-24): **A cópia imutável da trilha do backoffice é um objeto por registro, num bucket da `mfp-security` com Object Lock.** Uma função do ambiente lê o Stream da tabela da trilha e só pode acrescentar objetos; a política do bucket recusa gravar por cima. Em prod o modo é `COMPLIANCE` por 731 dias: nem a raiz da conta nem a…
- **DEC-1400** (2026-12-24): **O motivo de abrir uma ficha é pedido num diálogo antes dela, e o membro escolhido na tabela da família leva à ficha dele.** O diálogo tem o tipo (cinco opções da `RN-BKO-VISAO-002`) e o texto; nada da ficha é pedido ao serviço antes dele. Quem vem da ficha de uma pessoa encontra essa pessoa já escolhida na família…
- **DEC-1406** (2026-12-24): **As ações da equipe vêm da trilha, por um índice por família ou conta.** A função da identidade só consulta esse índice; a trilha inteira continua lida só pelo `servico-backoffice`. A linha do tempo mostra as ações concluídas, com o motivo e sem o nome do operador, e deixa as consultas na trilha. O filtro "Conta e…
- **DEC-1408** (2026-12-24): **A linha do tempo diz o fato com o mesmo nome nas duas fichas.** O evento vem na forma do requisito ("Convite criado", "Meta de macros alterada"), quem fez vem ao lado, e as ações da equipe levam a marca "Equipe My Family Pal" e o motivo. Na ficha da família ela é um cartão com o filtro numa lista; na do usuário, u…
- **DEC-1409** (2026-12-24): **Os dados do membro ficam numa tabela só, com a coluna do módulo, e em valores curtos.** O requisito fala em abas por módulo; com dois módulos, a tabela única mostra tudo sem troca de aba. Cada linha traz um número, um estado ou o último registro, e o detalhe continua no app da família
- **DEC-1410** (2026-12-24): **Cada módulo decide sozinho se o dado sensível está revelado.** Alimentação e saúde guardam uma cópia da revelação, por membro e operador, que expira junto com os 30 minutos; sem ela, a consulta nem lê o dado. A tela só consulta a saúde depois da revelação e tenta de novo por até 15 segundos enquanto a cópia chega.…
- **DEC-1426** (2026-12-24): **Um nome novo no catálogo base tira a tradução automática do nome antigo.** O operador corrige o nome principal do item; os apps em pt-BR mostram a tradução feita pela carga, que descreve o nome que deixou de valer. Sem tirá-la, a correção não chegaria a essas famílias. O item renomeado passa a ter um nome só, o qu…
- **DEC-1440** (2026-12-24): **A tela Uso do assistente mostra tudo o que os requisitos aprovados pedem.** (Faixa DEC-1440 a DEC-1459 da frente de uso do assistente.) (1) Salvar tem dois passos: "Salvar" traz a prévia (famílias que perdem ou recuperam o assistente e a estimativa do custo; para um limite, os pedidos que pararam nele em 7 dias) e… _(vigente (rodada 05 r40))_
- **DEC-1442** (2026-12-24): **A aderência da tela Uso do assistente é medida sem as partes do protótipo que ainda não foram construídas.** Lotes, Trilha e as abas "Acesso ao MCP", "Pausas e alertas" e "Confirmações" ficam em `prototipo_ocultar` no roteiro de captura do módulo 05. Sem isso, 11 das 18 capturas ficam entre 89,4% e 94,8%. Cada sel…
- **DEC-1461** (2026-12-24): **O `mcp-backoffice` não guarda estado: a prévia e a confirmação são as da API de gestão.** A API já cria, guarda e gasta o `confirmationId` em todos os canais (DEC-181), então a tabela `mcp-confirmations` do ADR-0062 §1 não é criada. O servidor decide só a etapa: sem `confirmationId`, a chamada vai sempre como prév…
- **DEC-1463** (2026-12-24): **O escopo do token do MCP do backoffice é `<endereço do MCP>/use`, e não `admin-api/mcp`.** Precisa os itens 2 e 3 do ADR-0062 (a API de gestão passa a aceitar esse mesmo token), pelo mesmo motivo da DEC-947: os clientes do Claude mandam o endereço do MCP como destino, e o Cognito só grava o destino no token quando…
- **DEC-1464** (2026-12-24): **A aprovação de uma ação do MCP fica na própria confirmação da API de gestão, e exige passkey usada depois do pedido.** A prévia de uma ação que pede passkey guarda, por 5 minutos, o cliente, o alvo, o efeito e o motivo; `AdminApproveActionRequest` marca essa confirmação, e só ela, como aprovada. Um login anterior…
- **DEC-1465** (2026-12-24): **Desconectar um cliente é recusar, na API de gestão, todo token daquele login.** O Cognito só revoga uma renovação para quem tem o token dela, e o servidor não o tem. A API anota cada conexão pelo identificador do login que o Cognito põe em todo token (`origin_jti`), com o cliente, o início e o último uso, e recusa…
- **DEC-1467** (2026-12-24): **O PR da página de aprovação entra com três casos do `RF-BKO-ACESSO-004` adiados, só no painel.** A página entrega o C04 (pelo MCP), e por isso o portão cobra o RF inteiro. C01 (excluir conta pede a passkey), C02 (passkey recente não pede de novo) e C03 (bloquear um usuário não pede), com as capturas `bko-entrar-re…
- **DEC-1469** (2026-12-24): **A lista de ferramentas do MCP do backoffice usa os papéis que a API de gestão devolve em `AdminGetMyOperator`, e não os do token.** Em `dev`, o primeiro cliente real conectou e recebeu zero ferramentas: a lista era filtrada pelo `cognito:groups` do token, que não trouxe nenhum papel. A API já lê os papéis do pool…
- **DEC-1470** (2026-12-28): **O fim automático do acesso ao MCP de um membro entra na trilha pela função da linha do tempo, a partir do evento.** A `RN-BKO-MCPMEM-005` pede o registro também quando ninguém da equipe agiu, e quem sai, é removido ou exclui a conta passa pela API das famílias, que não escreve na trilha e não deve ganhar esse aces…
- **DEC-1471** (2026-12-28): **O cartão do acesso ao MCP pede só o texto do motivo, e a lista de acessos também busca pela conta.** (1) O painel de liberar e de retirar tem um só campo "Motivo", como no protótipo, mas de texto livre: o protótipo mostra uma lista de motivos prontos. O campo começa com o texto dado para abrir a ficha. O tipo do m…
- **DEC-1489** (2026-12-24): **A medida da DEC-1204 vale também para as fichas do usuário e da família.** No roteiro de captura do módulo 05, `prototipo_ocultar` esconde das telas `FichaUsuario` e `FichaFamilia` só as partes do protótipo que nenhum PR entregou ainda: Lotes e Trilha no menu; os botões das ações no cabeçalho e nos membros, até o…
- **DEC-2401** (2026-12-28): **O texto dos campos vai para o centro em todas as plataformas que têm o desvio.** O web corrige junto com os protótipos, no componente que os dois dividem. O iPhone foi medido e já está no centro, então não muda; o Android também não

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-USOIA-009` | **Pausa do assistente:** por pessoa ou por família inteira, com motivo obrigatório e data final opcional; uma pessoa ou família tem no máximo uma pausa ativa. Só o Administrador da plataforma pausa e retoma, com passkey (`RN-BKO-USOIA-002`); Suporte e Leitura veem a pausa e o motivo. Vale em até 1 minuto, também para o MCP de membros (`RN-IA-MCP-001`). Pausas sem data aparecem numa lista para revisão semanal. A família vê só o aviso do `RF-IA-CONVERSA-018`, nunca o motivo. Nesta fase, nenhum alerta pausa sozinho (`PQ-349`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-017](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-SEG-018](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-ADMIN-SEG-005](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado), [ADR-0072](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0072-controles-de-plataforma-do-assistente.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `REV-010` ADR-0072 (controles de plataforma do assistente), `RNF-AGENTE-SEG-016` a `-019`, `RNF-AGEN.

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Pausar uma família com prazo | cobre | Mockado, Screenshot, E2E | `codigo/apps/web-admin-app/tests/rf-bko-usoia-007.test.tsx` |
| C02 Pausar só uma pessoa | cobre | Mockado, E2E | `codigo/apps/web-admin-app/tests/rf-bko-usoia-007.test.tsx` |
| C03 Retomar antes do prazo | provável N/A | Mockado, E2E | `codigo/apps/web-admin-app/tests/rf-bko-usoia-007.test.tsx` |
| C04 Fim do prazo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-admin-app/tests/rf-bko-usoia-007.test.tsx` |
| C05 Vindo de um alerta | cobre | Mockado, Screenshot | `codigo/apps/web-admin-app/tests/rf-bko-usoia-007.test.tsx` |
| C06 Suporte não pausa | cobre | Mockado, Screenshot, E2E | `codigo/apps/web-admin-app/tests/rf-bko-usoia-007.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-USOIA-007] <título do cenário>`, para `grep -r RF-BKO-USOIA-007 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-admin-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/web-admin-app run "/^(typecheck|test|lint|build)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-USOIA-007.md](../../../../06-qualidade/validacoes/05-backoffice/uso-do-assistente/RF-BKO-USOIA-007.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-USOIA-007 --componentes admin`. Cada componente preenche as próprias linhas (`Componente` = `admin`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-admin-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-USOIA-007` | `28a5f261751e0c3d` |
| Cenário | `Fim do prazo` | `d7ba2ebace4dc14b` |
| Cenário | `Pausar só uma pessoa` | `cfcbc8aadeebf04e` |
| Cenário | `Pausar uma família com prazo` | `ea1a989c65ec8771` |
| Cenário | `Retomar antes do prazo` | `19c858ea241e2eaa` |
| Cenário | `Suporte não pausa` | `c80ab15d24f67cc6` |
| Cenário | `Vindo de um alerta` | `ec27be116029b9c8` |
| RN | `RN-BKO-USOIA-009` | `f0be9da6f794305c` |
| Contrato | `codigo/contratos/agent/admin/commands/AdminResumeAssistant.v1.json` | `c14ce522ccc6de6b` |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSuspendAssistant.v1.json` | `5f4ea2c53394dd74` |
| Contrato | `codigo/contratos/agent/admin/queries/AdminListAssistantControls.v1.json` | `2f2f5d183b89185a` |
| Tela | `backoffice/FichaFamilia` | `b74bc2401599093c` |
| Tela | `backoffice/UsoDoAssistente` | `278cf7be323029c7` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `DataTable` | `37cd167958beaa19` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `StatGroup` | `cc5cce7564c42049` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-23 | base alterada | Tela `backoffice/FichaFamilia` (ab77f525→73493217) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f) |
| 2026-12-24 | base alterada | Tela `backoffice/UsoDoAssistente` (d5494f47→f7a03c02) |
| 2026-12-24 | base alterada | Tela `backoffice/UsoDoAssistente` (f7a03c02→278cf7be) |
| 2026-12-24 | base alterada | Tela `backoffice/FichaFamilia` (73493217→4e275708) |
| 2026-12-24 | base alterada | Tela `backoffice/FichaFamilia` (4e275708→a0a5722a) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/agent/admin/queries/AdminListAssistantControls.v1.json` (a0902905→faeb6514) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/agent/admin/commands/AdminSuspendAssistant.v1.json` (1562e207→5f4ea2c5); Contrato `codigo/contratos/agent/admin/queries/AdminListAssistantControls.v1.json` (faeb6514→2f2f5d18); Tela `backoffice/FichaFamilia` (a0a5722a→e7793ee3) |
| 2026-12-25 | base alterada | Tela `backoffice/FichaFamilia` (e7793ee3→b74bc240) |
| 2026-12-28 | status a fazer → implementada |  |
