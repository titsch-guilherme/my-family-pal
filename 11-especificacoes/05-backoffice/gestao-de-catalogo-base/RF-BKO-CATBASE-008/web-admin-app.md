---
id: ESP-RF-BKO-CATBASE-008-web-admin-app
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-CATBASE-008
componente: web-admin-app
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [web-admin-app]
base: c369aff3c4db444e
atualizado: 2026-12-25
---

# RF-BKO-CATBASE-008 · web-admin-app — Histórico do item e dos lotes

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-CATBASE-008](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/historias-de-usuario/README.md#rf-bko-catbase-008--histórico-do-item-e-dos-lotes) · capacidade `gestao-de-catalogo-base` · visão do RF: [README](README.md) · fila: [_por-componente/web-admin-app.md](../../_por-componente/web-admin-app.md)

> Como curador, quero ver quem mudou o quê em cada item e em cada lote, para rastrear correções.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Catalogo, Lotes |
| Componentes do design system em `3-aprovado` | ✅ | 16 componentes |
| Fluxos em `3-aprovado` | ✅ | 02-lote-do-catalogo |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** módulo `gestao-de-catalogo-base` em `codigo/apps/web-admin-app/src/modules/gestao-de-catalogo-base/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-admin-app](../../../../03-arquitetura/02-por-componente/web-admin-app/README.md) · ficha [04-componentes/web-admin-app](../../../../04-componentes/web-admin-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminGetBaseFood` | consulta (`GET`); respeita a consistência eventual | [AdminGetBaseFood.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetBaseFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminUpdateBaseFood` | envia (`POST`, com `Idempotency-Key` por tentativa) | [AdminUpdateBaseFood.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminUpdateBaseFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminListCatalogBatches` | consulta (`GET`); respeita a consistência eventual | [AdminListCatalogBatches.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetCatalogBatch` | consulta (`GET`); respeita a consistência eventual | [AdminGetCatalogBatch.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Catalogo](../../../../05-design/telas/3-aprovado/backoffice/Catalogo/README.md) | `lista`, `editar`, `salvo`, `desativar`, `sugestoes`, `recusar`, `leitura` | compact, medium, expanded, large | [Catalogo.dc.html](../../../../05-design/telas/3-aprovado/backoffice/Catalogo/Catalogo.dc.html) | 3-aprovado |
| [Lotes](../../../../05-design/telas/3-aprovado/backoffice/Lotes/README.md) | `lista`, `enviar`, `validando`, `recusado`, `previa`, `vencida`, `aplicando`, `parado`, `aplicado`, `desfazer` | compact, medium, expanded, large | [Lotes.dc.html](../../../../05-design/telas/3-aprovado/backoffice/Lotes/Lotes.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Catalogo | compact | NavigationRail | 1 | — | — | o próprio |
| Catalogo | medium | NavigationRail | 1 | 2 colunas | — | o próprio |
| Catalogo | expanded | NavigationRail | 1 | 2 colunas | — | o próprio |
| Catalogo | large | rail expandido (gaveta) (2 estado(s) diferem) | 2 (lado a lado) | 2 colunas | — | o próprio |
| Lotes | compact | NavigationRail | 1 | — | — | o próprio |
| Lotes | medium | NavigationRail | 1 | — | — | o próprio |
| Lotes | expanded | NavigationRail | 1 | 5 colunas | — | o próprio |
| Lotes | large | rail expandido (gaveta) | 1 | 5 colunas | — | o próprio |

- Catalogo: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- Lotes: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| Chip | [Chip/web-app.md](../../../00-design-system/Chip/web-app.md) | 3-aprovado |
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
| Catalogo | `mfp-badge` | `info`, `success`, `warning` | `Badge` | ✓ |
| Catalogo | `mfp-banner` | `warning` | `Banner` | ✓ |
| Catalogo | `mfp-button` | `danger`, `outline`, `primary`, `sm`, `text` | `Button` | ✓ |
| Catalogo | `mfp-card` | — | `Card` | ✓ |
| Catalogo | `mfp-checkbox` | — | `Checkbox` | ✓ |
| Catalogo | `mfp-chip` | — | `Chip` | ✓ |
| Catalogo | `mfp-data-table` | `compact` | `DataTable` | falta |
| Catalogo | `mfp-dialog` | — | `Dialog` | ✓ |
| Catalogo | `mfp-field` | `unit` | `Field` | ✓ |
| Catalogo | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Catalogo | `mfp-segmented` | — | `Segmented` | falta |
| Catalogo | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Catalogo | `mfp-tabs` | — | `Tabs` | falta |
| Catalogo | `mfp-top-bar` | — | `TopBar` | ✓ |
| Lotes | `mfp-badge` | `danger`, `info`, `success`, `warning` | `Badge` | ✓ |
| Lotes | `mfp-banner` | `danger`, `warning` | `Banner` | ✓ |
| Lotes | `mfp-button` | `danger`, `outline`, `primary`, `sm`, `text` | `Button` | ✓ |
| Lotes | `mfp-card` | `filled` | `Card` | ✓ |
| Lotes | `mfp-chip` | — | `Chip` | ✓ |
| Lotes | `mfp-data-table` | `compact` | `DataTable` | falta |
| Lotes | `mfp-field` | — | `Field` | ✓ |
| Lotes | `mfp-inline-confirm` | `danger`, `end` | `InlineConfirm` | falta |
| Lotes | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Lotes | `mfp-progress` | `lg` | `ProgressBar` | ✓ |
| Lotes | `mfp-progress-label` | — | `ProgressLabel` | falta |
| Lotes | `mfp-segmented` | — | `Segmented` | falta |
| Lotes | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Lotes | `mfp-stat` | — | `Stat` | falta |
| Lotes | `mfp-stat-group` | — | `StatGroup` | ✓ |
| Lotes | `mfp-top-bar` | — | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Fluxos:** [02-lote-do-catalogo](../../../../05-design/fluxos/3-aprovado/backoffice/02-lote-do-catalogo/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-182** (2026-12-14): Os pontos 1 a 3 do catálogo administrativo do backoffice (um arquivo com uma seção por serviço; funções próprias para operadores, clientes conectados e trilha em `/api/backoffice/v1`; espelho gerado do contrato público) ficam aprovados como decisão de arquitetura. Como o ADR-0061 está aprovado e não se edita, eles v…
- **DEC-243** (2026-12-13): No web, o que é só local mora num arquivo `*.local.ts(x)` com um gêmeo `*.release.ts(x)` (que exporta `undefined` ou o vazio). O build de produção troca um pelo outro (`NormalModuleReplacementPlugin` no webpack do web-app; plugin `releaseTwins` em `codigo/apps/scripts/vite-release.ts` na landing e no backoffice), e… _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-245** (2026-12-13): Módulos web sem serviço recebem em dev e prod um adaptador vazio ou indisponível, nunca o simulado: no web-app, `home`, `foods`, `recipes`, `menu` e `assistant` listam vazio; no backoffice, catálogo e monitoramento do assistente mostram o estado de erro, e o diretório de usuários e famílias fica sem dados até o serv… _(vigente (aprovada pelo responsável em 2026-12-13, cartão de decisão no chat do projeto: "Vazios em dev"))_
- **DEC-437** (2026-12-14): **Contratos administrativos do 05: dado pessoal fora da URL, promover só promove, motivo condicional e papéis sem repetição (code review cr01, BKO-007, -009, -011, -012).** (1) BKO-007: o `term` das buscas e o `reason` das queries vão no cabeçalho `X-Mfp-Admin-Params` (JSON em base64url, mesmas regras de `params`),… _(vigente; rodada 05 r04 aprovada pelo Guilherme em 2026-12-14 13:39 UTC ("Pode aprovar de 1 a 4"))_
- **DEC-500** (2026-12-14): (Faixa DEC-500 a DEC-509 para os controles de plataforma do assistente.) **As ideias do post da Netflix sobre isolar, observar e controlar agentes entram nos requisitos e na arquitetura do assistente como proposta.** Pedido do responsável na thread: "vamos ajustar as ADRs RF e RNF com essas sugestões". Entram: (1) o… _(vigente (ADR-0072, RF-IA-CONVERSA-018 e RF-BKO-USOIA-007 e -008 aprovados em 2026-12-14 nas rodadas 04 r07 e 05 r05; os RNF novos seguem `proposto`))_
- **DEC-940** (2026-12-22): **Haverá um serviço de MCP também para membros, com acesso liberado membro a membro pelo operador, no backoffice.** (Faixa DEC-940 a DEC-949 do MCP para membros.) O acesso nasce desligado para todos, e o administrador da família não consegue ligar. Muda a decisão de ter MCP só para o backoffice
- **DEC-1012** (2026-12-23): **O pool dos operadores começa só em dev e com o domínio de prefixo do Cognito** (`mfp-dev-backoffice.auth.us-east-1.amazoncognito.com`), porque o domínio próprio `auth.admin.<ambiente>` depende do CloudFront, ainda bloqueado na conta. A passkey fica presa ao domínio: na troca para o domínio próprio, cada operador c…
- **DEC-1013** (2026-12-23): **As funções próprias do backoffice ficam no `servico-backoffice`, um pacote com duas Lambdas.** Uma atende os commands e pode mudar o pool; a outra atende as queries e só lê. Não há projeção nem outbox: o dado é o próprio pool do Cognito, lido em toda chamada, para o papel novo e a desativação valerem na hora. A ta…
- **DEC-1014** (2026-12-23): **A trilha do backoffice começa numa tabela da conta do ambiente** (`mfp-<env>-backoffice-audit`), em que as funções só podem acrescentar registros, com 2 anos de retenção. Quem administra a conta ainda consegue apagá-la, então ela não cumpre a imutabilidade do `RN-BKO-AUDIT-004`. O backoffice não vai a prod antes d…
- **DEC-1018** (2026-12-24): **Convidar de novo o e-mail de um operador desativado o reativa.** A tabela de estados aprovada prevê a volta por "novo convite", e não havia operação para isso. O `AdminInviteOperator` serve aos dois casos, sem contrato novo: a conta volta com o mesmo `operatorId` e histórico, com o nome e o papel do convite, e cad…
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1212** (2026-12-24): **A cópia imutável da trilha do backoffice é um objeto por registro, num bucket da `mfp-security` com Object Lock.** Uma função do ambiente lê o Stream da tabela da trilha e só pode acrescentar objetos; a política do bucket recusa gravar por cima. Em prod o modo é `COMPLIANCE` por 731 dias: nem a raiz da conta nem a…
- **DEC-1406** (2026-12-24): **As ações da equipe vêm da trilha, por um índice por família ou conta.** A função da identidade só consulta esse índice; a trilha inteira continua lida só pelo `servico-backoffice`. A linha do tempo mostra as ações concluídas, com o motivo e sem o nome do operador, e deixa as consultas na trilha. O filtro "Conta e…
- **DEC-1410** (2026-12-24): **Cada módulo decide sozinho se o dado sensível está revelado.** Alimentação e saúde guardam uma cópia da revelação, por membro e operador, que expira junto com os 30 minutos; sem ela, a consulta nem lê o dado. A tela só consulta a saúde depois da revelação e tenta de novo por até 15 segundos enquanto a cópia chega.…
- **DEC-1420** (2026-12-24): **As telas do catálogo base seguem os requisitos.** `Catalogo` ganha exportar, "Sem selo", 50 por página com botões de página, data da última alteração, edição de nome, marca e os quatro valores com "Conferido no rótulo", e a confirmação com motivo para desativar e recusar. `Lotes` ganha o canal, o estado de arquivo…
- **DEC-1425** (2026-12-24): **Os protótipos `Catalogo` e `Lotes` contam a mesma história (rodada r31).** A ficha salva mostra a versão 5; o L-0042 é o lote do selo em toda parte; o lote desfeito é o L-0040, pelo L-0041, que também aparece na lista; todo lote da lista abre; as categorias têm o nome do `ART-CATEGORIAS-ALIMENTOS`. Nenhum texto do…
- **DEC-1426** (2026-12-24): **Um nome novo no catálogo base tira a tradução automática do nome antigo.** O operador corrige o nome principal do item; os apps em pt-BR mostram a tradução feita pela carga, que descreve o nome que deixou de valer. Sem tirá-la, a correção não chegaria a essas famílias. O item renomeado passa a ter um nome só, o qu…
- **DEC-1430** (2026-12-24): **A tela Lotes oferece continuar um lote que parou no meio da aplicação (rodada r32).** Quando o andamento fica 3 minutos sem avançar com a tela aberta, aparece o aviso com "Continuar a aplicação", que chama `AdminApplyCatalogBatch` de novo; o lote segue de onde parou. Retomar um lote que ainda anda não repete nada.…
- **DEC-1434** (2026-12-25): **Quando o código de barras de uma sugestão já é de um item do catálogo, a tela diz isso (rodada r33).** O texto é "Já existe um item com este código de barras. Nada mudou.", no lugar da mensagem genérica. Só o catálogo de textos muda; o serviço já recusava com `duplicate_barcode`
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
| `RN-BKO-CATBASE-008` | Toda alteração (item, lote, sugestão, desfazer) grava no **histórico do item** operador, canal, lote, data e hora, campos antes e depois e motivo, e entra na trilha de auditoria. O lote guarda quem enviou, o arquivo, a prévia, o relatório e o estado. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-ADMIN-API-002](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-OBS-007](../../../../02-requisitos-nao-funcionais/01-sistema/observabilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Histórico do item | cobre | Mockado, Screenshot, E2E | `codigo/apps/web-admin-app/tests/rf-bko-catbase-008.test.tsx` |
| C02 Lista de lotes | cobre | Mockado, Screenshot, E2E | `codigo/apps/web-admin-app/tests/rf-bko-catbase-008.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-CATBASE-008] <título do cenário>`, para `grep -r RF-BKO-CATBASE-008 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-admin-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/web-admin-app run "/^(typecheck|test|lint|build)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-CATBASE-008.md](../../../../06-qualidade/validacoes/05-backoffice/gestao-de-catalogo-base/RF-BKO-CATBASE-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-CATBASE-008 --componentes ali,admin`. Cada componente preenche as próprias linhas (`Componente` = `admin`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-admin-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-CATBASE-008` | `db82644911b9426b` |
| Cenário | `Histórico do item` | `d2f123aeb703ca39` |
| Cenário | `Lista de lotes` | `3ebca45fe2afc8d5` |
| RN | `RN-BKO-CATBASE-008` | `66c869de93df35f9` |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminUpdateBaseFood.v1.json` | `5c4156233d6e4962` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetBaseFood.v1.json` | `0c2afd6603f4cf32` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` | `6c0d910a1630c9d3` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json` | `89f1957edc29d479` |
| Tela | `backoffice/Catalogo` | `3bf4356688dbe177` |
| Tela | `backoffice/Lotes` | `b5a65dce612acdbd` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `DataTable` | `37cd167958beaa19` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `StatGroup` | `cc5cce7564c42049` |
| Fluxo | `backoffice/02-lote-do-catalogo` | `6dbac9d963be604a` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f) |
| 2026-12-24 | base alterada | Componente `Checkbox` (novo); Componente `Sheet` (novo); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetBaseFood.v1.json` (3d9eb74d→aa6676aa); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` (be8e6b1d→b29195bc); Contrato `codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json` (539ff11a→3f6ac48b); Fluxo `backoffice/02-lote-do-catalogo` (3dedb889→37b4080f); Tela `backoffice/Catalogo` (28daadc3→002b9821); Tela `backoffice/Lotes` (1642f2bb→e1c18978) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateBaseFood.v1.json` (ece0af9c→a4de2eb3); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetBaseFood.v1.json` (aa6676aa→2b4226e8); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` (b29195bc→b18c4d70); Contrato `codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json` (3f6ac48b→d605a1e4) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` (b18c4d70→6c0d910a); Contrato `codigo/contratos/nutrition/admin/queries/AdminListCatalogBatches.v1.json` (d605a1e4→89f1957e) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateBaseFood.v1.json` (a4de2eb3→58967d74); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetBaseFood.v1.json` (2b4226e8→89baa3f3) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetBaseFood.v1.json` (89baa3f3→0c2afd66); Tela `backoffice/Catalogo` (002b9821→d881a67d); Tela `backoffice/Lotes` (e1c18978→11d746c1) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateBaseFood.v1.json` (58967d74→5c415623) |
| 2026-12-25 | base alterada | Fluxo `backoffice/02-lote-do-catalogo` (37b4080f→6dbac9d9); Tela `backoffice/Catalogo` (d881a67d→3bf43566); Tela `backoffice/Lotes` (11d746c1→b5a65dce) |
| 2026-12-25 | status a fazer → em implementação |  |
