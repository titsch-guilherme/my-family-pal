---
id: ARQ-COMP-API-AGENTE
status: proposto
deriva_de: [AGENTS.md, 01-requisitos-funcionais/04-assistente-ia, 02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0007, ADR-0016, ADR-0017, ADR-0024, ADR-0033, ADR-0072, DEC-1001, DEC-1443]
afeta: [api-agente]
atualizado: 2026-12-24
---

# Arquitetura — `api-agente`

Assistente AI Native: conversa com o usuário e opera as funcionalidades **exclusivamente** pelos contratos CQRS, **com as capacidades do usuário do chat**. Isolado dos microsserviços (invariante 4). Ficha operacional: `04-componentes/api-agente/README.md`; segurança detalhada: [`03-arquitetura/01-sistema/05-seguranca-e-autenticacao/assistente-com-capacidades-do-usuario.md`](../../01-sistema/05-seguranca-e-autenticacao/assistente-com-capacidades-do-usuario.md).

| Item | Definição |
|---|---|
| Endereço | `my-family-pal.com/agent/*` (dev: `dev.`) |
| Compute | Alvo **Amazon Bedrock AgentCore Runtime** (sessão isolada por conversa); plano B **Lambda com response streaming** atrás de API Gateway REST — sujeito a PoC ([ADR-0007](../../01-sistema/02-decisoes-adr/0007-compute-api-agente.md); análise em `03-arquitetura/01-sistema/07-infraestrutura/analise-compute-microsservicos.md`) |
| Empacotamento | Servidor HTTP **Fastify** em container com o contrato do AgentCore (`POST /invocations`, `GET /ping`, porta **8080**), ou pacote Lambda do mesmo app, com `@fastify/aws-lambda` em modo de stream (`main/lambda.ts`, ADR-0007) |
| Linguagem e framework | TypeScript 7.0.2 em Node 26.14.0 e **Fastify 5.12.8**, arquitetura hexagonal ([ADR-0033](../../01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), seção "api-agente"; ADR-0016). Camadas: [`09-modulos-e-camadas`](../../01-sistema/09-modulos-e-camadas/README.md) |
| LLM | Amazon Bedrock (ConverseStream com uso de ferramentas) + Guardrails ([ADR-0024](../../01-sistema/02-decisoes-adr/0024-provedor-llm-amazon-bedrock.md)). O modelo é configuração, sempre num perfil de inferência dos Estados Unidos (`us.`, `DEC-1001`); a versão é escolhida com a infraestrutura. Metas de custo aceitas: US$ 1/família/mês, teto US$ 3 (PQ-038, `RNF-CUSTOS-006`). Em `dev`, o provedor passa a ser a API da Anthropic quando a conta existir ([ADR-0095](../../01-sistema/02-decisoes-adr/0095-modelo-do-assistente-pela-api-da-anthropic.md), `DEC-2530`) |
| Dados próprios | DynamoDB `mfp-<env>-agente`: conversas, `PendingAction`, auditoria, cotas (CMK; TTL) |
| Código | `codigo/servicos/api-agente` |

## Módulos

Servidor Fastify hexagonal, **app próprio e isolado** dos serviços CQRS: não importa código de nenhum serviço, não usa o plugin de autenticação por claims do API Gateway do `@mfp/service-kit` (a autenticação de entrada é própria, abaixo) e só reutiliza do kit as partes genéricas (logger pino com os campos obrigatórios, correlação, erros RFC 9457) e `@mfp/contracts`. Mapeamento das pastas para as camadas:

| Camada | Pastas |
|---|---|
| `domain/` + `application/` | `policy/`, `confirmations/`, `quotas/`, `context/`, laço do agente e casos de uso (enviar mensagem, confirmar/rejeitar ação, excluir conversa) |
| `ports/` | LLM, ferramentas (contratos CQRS), conversas/memória, auditoria, validação de token |
| `adapters/inbound/` | `http/`: Fastify (`/invocations`, `/ping`, streaming); roteia a ação lógica pelo campo `action` |
| `adapters/outbound/` | `llm/` (Bedrock ou API da Anthropic, + Guardrails), `tools/`/`executor` HTTP (lista de hosts permitidos, token do usuário), DynamoDB `mfp-<env>-agente`, `auth/` (JWKS do Cognito) |
| `main/` | `container.ts` (composition root), `runtime.ts` (entrada na AWS, `app.listen` na 8080), `server.ts` e `local.ts` (só local, ADR-0067) |

Estrutura por responsabilidade (as pastas abaixo se distribuem nas camadas da tabela):

```
codigo/servicos/api-agente/src/
├── http/          servidor (/invocations, /ping); roteia ações lógicas; streaming
├── auth/          validação do JWT do Cognito (JWKS, iss, token_use, client_id, exp, escopo mfp-agent/chat)
├── context/       contexto da requisição: uid, família ativa, papel (claims) + QRY-GetMyContext, unidades da conta (QRY-GetMyPreferences)
├── tools/         registro de ferramentas gerado de codigo/contratos (x-assistant.*)
├── policy/        filtro de ferramentas por escopo/papel, regras de confirmação (nível efetivo = máximo entre contrato e `agent-controls`), pausa por pessoa/família, marcação de conteúdo de terceiros
├── executor/      execução determinística: valida schema, fixa contexto, chama /api com o token do usuário
├── confirmations/ PendingAction (hash, expiração, confirmação/rejeição)
├── llm/           adaptadores do Bedrock e da API da Anthropic (modelo por configuração), Guardrails, montagem de prompt
├── memory/        histórico da conversa (janela + resumo), TTL
├── audit/         AgentAuditRecord + métricas
└── quotas/        limites por usuário/família (mensagens, tokens, ferramentas por turno)
```

Orquestração: **laço próprio e enxuto sobre a API Converse do Bedrock** ([ADR-0052](../../01-sistema/02-decisoes-adr/0052-laco-proprio-do-agente-sobre-a-api-converse.md), `proposto`, responde à PQ-046): o modelo propõe, o executor decide e executa. O executor, a política e a confirmação são código nosso e testável; as portas `LLM` e `ports/` isolam o provedor do domínio.

Decisões do módulo 04 (2026-12-13, todas `proposto` até a revisão do responsável):

| ADR | O que decide |
|---|---|
| [ADR-0056](../../01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) | A resposta é um fluxo de eventos tipados; a mensagem é uma lista de partes; os cartões são montados pelo sistema |
| [ADR-0052](../../01-sistema/02-decisoes-adr/0052-laco-proprio-do-agente-sobre-a-api-converse.md) | Laço próprio sobre a API Converse, sem framework de agentes |
| [ADR-0053](../../01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md) | Avaliação do modelo como contexto de qualidade próprio, com portão GA |
| [ADR-0054](../../01-sistema/02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico.md) | Propostas (plano, refeição, receita) como ação pendente, salvas de uma vez com compensação |
| [ADR-0055](../../01-sistema/02-decisoes-adr/0055-fotos-enviadas-ao-assistente-com-processamento-efemero.md) | Foto enviada direto ao armazenamento, lida uma vez e apagada |
| [ADR-0072](../../01-sistema/02-decisoes-adr/0072-controles-de-plataforma-do-assistente.md) | Controles de plataforma: origem `actor.via` nos serviços, pausa por pessoa ou família, confirmação que só endurece sem deploy (perfil `agent-controls` do AppConfig), detecções de segurança (`SIN-IA-17`), fadiga de confirmação e critérios a mais para a PoC do ADR-0007 |

## Ações lógicas (API do agente)

Os contratos estão em [`codigo/contratos/agent/`](../../../codigo/contratos/agent/README.md) e no [catálogo do assistente](../../01-sistema/03-cqrs-e-eventos/catalogo-assistente.md). Seguem a mesma convenção dos serviços: `POST /agent/v1/commands/<Nome>` e `GET /agent/v1/queries/<Nome>`.

| Contrato | Descrição |
|---|---|
| `QRY-GetAssistantStart` | O que a tela inicial precisa: em nome de quem, sugestões pelo papel, limite e disponibilidade |
| `CMD-SendMessage` | Envia a mensagem; a resposta é o fluxo de eventos `MessageStreamEvent` (texto, andamento de ferramenta, cartões) |
| `CMD-StopResponse` | Interrompe a resposta em andamento |
| `CMD-ResolvePendingAction` | Decisão da pessoa num cartão de confirmação ou de proposta (confirmar, cancelar, salvar, descartar) |
| `CMD-UndoAssistantAction` | Desfaz um registro simples recém-feito |
| `QRY-ListConversations` · `QRY-GetConversation` | Histórico do próprio usuário |
| `CMD-DeleteConversation` · `CMD-DeleteAllConversations` | Exclusão pelo usuário |
| `QRY-ListMyAssistantActions` | O que o assistente fez em nome da pessoa (e sobre os dependentes dela) |
| `CMD-CreateAttachmentUpload` | Endereço assinado para enviar uma foto (ADR-0055) |

No AgentCore Runtime todas chegam em `/invocations` (reescrita de path no CloudFront) e o servidor roteia pelo campo `action` do corpo; o `conversationId` é o identificador de sessão do runtime.

Formato do corpo de `/invocations` (proposto com o código): `{ "action": "<Nome do contrato>", "input": { ... }, "idempotencyKey": "..." }`. `input` é o corpo do command ou os parâmetros da query, com o mesmo schema; `idempotencyKey` só vale quando o cabeçalho `Idempotency-Key` não chega ao runtime. A resposta é a mesma da rota `/agent/v1/...`.

## Um pedido, do envio à resposta

1. O serviço lê família e papel da pessoa, confere o limite do mês e a cota e grava o pedido e a resposta vazia numa transação só. Ela falha se já houver outra resposta em andamento na conversa (`409 request-in-progress`).
2. O laço (`application/turn.ts`) chama o modelo, confere cada ferramenta pedida contra o contrato e o papel, chama os serviços e devolve o resultado ao modelo, até a resposta ou um limite do ADR-0063.
3. A resposta é gravada quando termina. Se a conexão cair, o serviço continua até o fim, e o app lê a conversa de novo. Uma resposta com mais de 3 minutos sem terminar aparece como interrompida.
4. "Parar" grava a marca na conversa, porque o toque pode chegar a outra instância; quem escreve a resposta a procura a cada meio segundo.
5. Limite do mês, excesso de pedidos, pausa e modelo fora do ar respondem `200` com um único evento `message.failed` e o aviso do catálogo; nada é gravado.

As ferramentas são geradas dos contratos por `pnpm generate:tools` (`catalog.generated.ts`); um teste falha se o arquivo estiver atrasado. `familyId` e idioma são preenchidos pelo serviço, e o modelo não os vê. `GetInviteShareLink` fica fora: o link chega à pessoa por um botão, com as ações.

Modelo, limites e cotas são configuração: [variáveis do serviço](../../../codigo/servicos/api-agente/README.md#configuração).

**Registro das ações** (`RN-IA-LIMITES-010`): toda alteração é gravada antes de sair e outra vez com o resultado. Sem a primeira gravação ela não sai. Se a segunda falhar, o registro fica sem resultado: ninguém sabe se foi feita, e a tela não a mostra. Também ficam registrados o cancelamento no cartão, a alteração recusada antes do cartão (sem resumo, e por isso fora da tela) e a leitura de dado que pertence a outro membro, pelo `memberId` do pedido ou do resultado, sem o valor lido. Consultas da família inteira (membros, cardápio da semana) não entram. O resumo é o mesmo texto do cartão ("Cancelar o convite de Pedro"), na língua do pedido.

**Aviso de emergência** (`RN-IA-LIMITES-017`): vem de uma lista de expressões em português e inglês (`domain/emergency.ts`), nunca do modelo, e aparece mesmo quando o pedido é recusado ou falha.

**Conversa longa** (`RNF-AGENTE-CUSTOS-002`): as últimas 20 mensagens vão inteiras para o modelo. Das 60 anteriores vai um resumo de até 2.500 caracteres, montado pelo serviço sem chamar o modelo: o que a pessoa pediu, cortado em 160 caracteres, e o que foi feito, pelo título dos cartões. O que o filtro de conteúdo recusou fica fora, e se não couber tudo saem os pedidos mais antigos.

**Falta de permissão** (`RF-IA-CONVERSA-007`): quando os dados do cartão já mostram que o serviço recusaria a ação (remover outro adulto sem ser administrador, mudar o nome de outro adulto), a pessoa é avisada na hora, sem cartão. Quem decide continua sendo o serviço.

**Ações do MCP para membros** (`RF-IA-MCP-006`): o `mcp-membros` avisa por evento, e a função `mcp-actions` grava no mesmo registro, com `channel=mcp` e o nome do cliente. Os dois avisos de uma alteração podem chegar em qualquer ordem ou repetidos: o que tem resultado prevalece. Ali não há "Desfazer". A função `mcp-controls` responde ao servidor se há pausa em vigor.

**Modo treino** (`RF-IA-TREINO-*`, ADR-0065): com o `sessionContext`, o prompt ganha as instruções do treino e as ações valem para a sessão que está na tela. Sessão no serviço: o agente chama os commands de saúde. Sessão no aparelho: ele devolve um `session_action`, e quem grava é o app, que também é quem começa a sessão (`DEC-1539`). O que o app não aplicou, ou a pessoa desfez nele, ele conta por `CMD-ReportSessionAction` (`DEC-2817`): o modelo recebe que não ficou registrado, e não refaz sozinho.

As ações disponíveis estão na [situação do serviço](../../../codigo/servicos/api-agente/README.md#situação).

## Autenticação e autorização

- JWT validado **em código** em toda chamada, além do autorizador de entrada do runtime (defesa em profundidade), com `aws-jwt-verify`. Falha ao buscar as chaves responde `503`, e não `401`, para não desconectar a pessoa.
- O escopo `mfp-agent/chat` (ADR-0015) é posto no token pelo gatilho de geração de token do Cognito, e não pedido pelos apps: o login por senha não pede escopos, e as sessões abertas o recebem na próxima renovação. A API e o serviço (`REQUIRED_SCOPE`) o cobram.
- Ver e apagar o histórico pede sessão, mas não família: quem saiu da família ou está com o assistente pausado continua podendo apagar as próprias conversas (`RN-IA-CONVERSA-010`, `RN-IA-CONVERSA-023`).
- Para os serviços, o agente **repassa o access token do usuário** (ADR-0017); não tem credencial própria para `/api` nem permissão IAM em tabelas de domínio. Permissões IAM do agente: Bedrock (modelos/guardrail permitidos; com a API da Anthropic, só o guardrail e o token de identidade para ela), tabela própria, KMS da própria chave, logs/traces.
- Obtenção do token de saída centralizada em `getDownstreamToken(context)` para permitir a evolução para token derivado (opção B).

## Comunicação com os serviços

- Chama somente `https://<api do ambiente>/api/<servico>/v1/...` (lista de hosts permitidos); sem ferramenta HTTP genérica.
- Cabeçalhos: `Authorization` (token do usuário), `Idempotency-Key` (uma por ação confirmada/executada), `X-Correlation-Id`, `X-Conversation-Id`, `X-Time-Zone` (o fuso do aparelho, repassado), `traceparent`. O serviço grava `actor.via=agent` e o `conversationId` a partir de `X-Conversation-Id` (`RNF-AGENTE-SEG-016`, ADR-0072 §1).
- Resultados das queries entram no contexto do modelo delimitados como dados; campos sensíveis só quando a tarefa exige.
- **Idioma fixado pelo executor (DEC-347):** as ferramentas cujo contrato tem `locale` (`search_foods`, `get_food`, `log_food`, `log_planned_meal`, `create_recipe`, `update_recipe`, `add_food_to_family_catalog`) recebem o `locale` da conversa (`CMD-SendMessage`), fixado pelo executor como o `familyId`; o modelo não o escolhe. Assim a busca acha "ovo" pelo nome pt-BR e o que o assistente registra guarda o nome no idioma de quem conversa, como nos apps (ADR-0075 opção D).

## Estado e cache

Sem cache de dados de domínio (sempre consulta os serviços). Estado: histórico da conversa e ações pendentes na tabela própria; sessão do runtime é efêmera.

| Item da tabela `mfp-<env>-agente` | Chave | Observação |
|---|---|---|
| Conversa | `PK=USER#<userId>`, `SK=CONV#<conversationId>` | Enquanto uma resposta é escrita, guarda também qual é, até quando segura a conversa e o toque em "Parar". Índice **local** `byUpdatedAt` (`PK` + `updatedAt`), com leitura consistente: a conversa apagada some da lista na hora. Índice local só se cria junto com a tabela |
| Mensagem | `PK=USER#<userId>#CONV#<conversationId>`, `SK=MSG#<messageId>` | O dono faz parte da chave. Apagar remove as mensagens antes da conversa, para uma nova tentativa terminar o que parou no meio |
| Pedido enviado | `PK=USER#<userId>`, `SK=SENT#<clientMessageId>` | `ttl` de 24 h. O mesmo pedido enviado de novo recebe a resposta que já existe |
| Ação à espera do toque | `PK=USER#<userId>`, `SK=ACTION#<pendingActionId>` | `ttl` de 24 h depois do prazo do cartão |
| Registro de ação | `PK=USER#<userId>#ACTIONS`, `SK=<actionId>`; com membro-alvo, também em `PK=FAMILY#<familyId>#MEMBER#<memberId>#ACTIONS` | `ttl` de 365 dias; a tela mostra 90. A segunda chave é a do responsável pelo dependente. Apagar conversas não o alcança |
| Leitura de dado de outro membro | As mesmas chaves, com `#LOOKUPS` | `ttl` de 365 dias. Nenhuma tela lista. A cópia imutável na conta de segurança (`RNF-OBS-007`) entra com a infraestrutura |
| Uso por pessoa | `PK=USER#<userId>`, `SK=USAGE#<minuto ou dia em UTC>` | `ttl` de 2 dias. Contador de pedidos |
| Uso por família | `PK=FAMILY#<familyId>`, `SK=USAGE#<AAAA-MM>` | `ttl` de 400 dias. Custo em milionésimos de dólar, no mês em UTC, pedidos cortados por limite e nome da família. Índice `byMonth` (`usageMonth` + `PK`), que só tem estes itens |
| Cortes por dia | `PK=USAGE#CUTS`, `SK=<AAAA-MM-DD>` | `ttl` de 40 dias. Pedidos cortados por limite, de todas as famílias |
| Sinais de alerta | `PK=USAGE#SIGNALS`, `SK=<hora>#<userId>` | `ttl` de 30 dias. Um item por pedido com recusa de serviço, bloqueio do executor, corte ou teto estourado: só contagens, nomes e ids. Saem com a conta |
| Teto e limites em vigor | `PK=SETTINGS`, `SK=USAGE` | Lido a cada pedido. `version` impede que uma mudança apague outra |
| Exceção de teto | `PK=SETTINGS#EXCEPTIONS`, `SK=FAMILY#<familyId>` | Uma por família, lida a cada pedido. Vale até o fim da data final, em UTC |
| Pausa | `PK=SETTINGS#PAUSES`, `SK=FAMILY#<familyId>` ou `USER#<userId>` | Uma por família ou pessoa, lida a cada pedido (DEC-1444, no lugar do AppConfig do ADR-0072 §2). O assistente volta no começo da data final, em UTC, que é o dia mostrado no app (`RF-IA-CONVERSA-018`) |
| Histórico de teto, limites e exceções | `PK=SETTINGS#CHANGES`, `SK=<changeId>#<campo>` | Sem `ttl` |
| Resposta de um command de gestão | `PK=IDEMPOTENCY#<operatorId>`, `SK=<chave>` | Com `ttl`; gravada na transação da mudança |

A conversa que a pessoa envia à equipe ao avaliar fica em outra tabela, `mfp-<env>-agente-shared` (`PK=USER#<userId>`, `SK=SHARED#<messageId>`, `ttl` de 30 dias), para que quem a leia não alcance as outras conversas (ADR-0053, item 5). Ela também sai com a conversa e com a conta. Nenhuma função lê o conteúdo: a permissão delas só busca as chaves e o `conversationId`, para achar o que apagar, e não deixa a gravação nem a exclusão devolverem o item.

Quando a conta é excluída (`EVT-UserAccountDeleted`), a reação `account-erasure` (fila com DLQ e Lambda própria) apaga tudo o que está em `USER#<userId>` e as mensagens das conversas (`RN-IDF-AUTH-010`, `RN-IA-CONVERSA-010`). O registro de ações é auditoria: fica até o `ttl` dele (`RN-IA-LIMITES-010`). O uso por família fica. Quando a família é excluída (`EVT-FamilyDeleted`), a mesma reação apaga a exceção e a pausa dela e o nome dela dos itens de uso, e o painel mostra o id (`DEC-1443`).

**Gestão pelo backoffice:** duas Lambdas próprias, ligadas à API de gestão (ADR-0061). Leem o índice `byMonth`, os cortes, os sinais e os ajustes, e só a de commands grava, nos ajustes. Não alcançam conversas nem o registro de ações. A função do chat tem uma negação explícita de escrita nos ajustes, para que nada do que o modelo peça os mude.

Quando o titular pede uma cópia dos dados (`EVT-UserDataExportRequested`, `RF-BKO-ACAO-007`), a reação `data-export` grava no bucket das exportações as conversas e o registro de ações da pessoa.

Retenção de 90 dias: a leitura já esconde o que venceu; o TTL apaga depois.

## Observabilidade

Logs sem conteúdo de mensagens em produção (ADR-0014), tracing 100% enquanto o volume for baixo, métricas de tokens/custo por família (sem ID em dimensão de métrica — vai em log/EMF conforme ADR-0011), taxa de confirmações/rejeições (com a leitura de fadiga, `RNF-AGENTE-QUAL-005`), `403` vindos dos serviços, e as detecções de segurança por pessoa do ADR-0072 §4 (`SIN-IA-17`, `RNF-AGENTE-SEG-018`). Avaliação contínua em `06-qualidade`. Ver [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

## CI e testes

Convenção em [ADR-0036](../../01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (proposto).

| Item | Definição |
|---|---|
| Workflow | `.github/workflows/ci-api-agente.yml`, filtro de caminho `codigo/servicos/api-agente/**`, `codigo/contratos/**` (o registro de ferramentas é gerado dos contratos) e pacotes `@mfp/*` de que depende; usa `_node.yml` |
| Na CI | Tudo: checagem de arquitetura, `typecheck`, testes de política/confirmação/cotas/executor com LLM e serviços falsos (sem chamar o modelo real), build da imagem do container. O comportamento do modelo real não é testado na CI: é observado em uso, por telemetria (`06-qualidade/avaliacao-do-assistente`, [ADR-0053](../../01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md)); a esteira automatizada ficou no backlog (`BKL-036`). Fluxos conforme o [ADR-0036](../../01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) |
| Só local | Conversas exploratórias contra o modelo real em `dev`, se úteis, com o resultado anexado ao PR |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/api-agente.md` (Definition of Done: ferramenta só via contrato, confirmação de ações sensíveis, logs sem conteúdo de mensagens) |
| Deploy | `deploy-dev.yml` após merge (só se o agente mudou) e `deploy-prod.yml` com aprovação manual, via `_cdk-deploy.yml` |
| Ambiente local completo | Servidor Fastify na porta 8080 (`main/server.ts`) chamando os serviços locais com o token do usuário; o LLM local é um adaptador falso ou o provedor real por configuração; detalhe no [ADR-0035](../../01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) (proposto) |

## Perguntas em aberto

1. Proposta em 2026-12-13 (PQ-046, ADR-0052): laço próprio sobre Converse, em TypeScript, sem exceção ao ADR-0016. Aguarda a decisão do responsável na revisão do módulo 04.
2. Modelo inicial: escolhido com a infraestrutura em `dev`, o mais barato que atende (ADR-0024). O orçamento por família já está aceito (PQ-038: meta US$ 1, teto US$ 3/família/mês) e entra no dashboard de custos (`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`).
3. Conversas: a retenção padrão de 90 dias já está proposta em `RNF-PRIV-007` (`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`) e no modelo de dados (`03-arquitetura/01-sistema/04-dados`, seção 5), aguardando validação; segue em aberto só se o usuário pode desativar o histórico.
