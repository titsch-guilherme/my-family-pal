---
id: ARQ-INFRA-COMPUTE
status: proposto
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (itens 4, 4.2 e 5), 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/escalabilidade, 02-requisitos-nao-funcionais/01-sistema/desempenho, 02-requisitos-nao-funcionais/01-sistema/seguranca, 02-requisitos-nao-funcionais/02-por-componente/api-agente]
afeta: [servicos-cqrs, api-agente, codigo/infra, codigo/servicos]
atualizado: 2026-12-07
---

# Análise comparativa de compute para os microsserviços e o assistente

Item 5 do pedido: comparar as opções para rodar os microsserviços CQRS e o `api-agente`, com base nos requisitos do item 4 (contas por ambiente, serviços gerenciados, escalabilidade horizontal, custo tendendo a zero sem uso). Resultado: [ADR-0006](../02-decisoes-adr/0006-compute-servicos-cqrs-lambda.md) (serviços CQRS) e [ADR-0007](../02-decisoes-adr/0007-compute-api-agente.md) (assistente).

Fatos de preço, limites e disponibilidade foram conferidos em 2026-12-07 nas fontes listadas no fim. Preços em `us-east-1`, a região primária ([ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md)), salvo indicação.

## 1. Resumo da recomendação

| Carga | Recomendação | Plano B | Revisar quando |
|---|---|---|---|
| Serviços CQRS (commands, queries, projeções) | **AWS Lambda arm64 + API Gateway HTTP API**, uma função para o lado command e outra para o lado query de cada serviço; projeções e consumidores de eventos em Lambda via SQS/EventBridge | Lambda Web Functions (quando disponível na região) ou ECS Fargate para o serviço que ficar "quente" | Volume sustentado acima de ~15 req/s em média por serviço (~40 M req/mês) ou conta mensal de Lambda + API Gateway de um serviço acima de ~US$ 70 por 3 meses (seção 6) |
| `api-agente` | **Amazon Bedrock AgentCore Runtime**, condicionado a uma PoC curta com critérios de saída | **Lambda com response streaming atrás de API Gateway REST API** (mesmo código, empacotado com Lambda Web Adapter) | PoC reprovada; necessidade de WebSocket/voz (favorece AgentCore); preço por sessão subir de forma relevante |

## 2. Requisitos que viram critérios

| # | Critério | Origem | Peso CQRS | Peso agente |
|---|---|---|---|---|
| C1 | Custo ocioso (scale-to-zero) | 4.2 "custo para 0 quando não usado" | 16 | 14 |
| C2 | Custo com volume crescente (ponto de virada) | 4.2 + RNF custos | 10 | 6 (tokens de LLM dominam) |
| C3 | Escalabilidade horizontal | 4.2 | 10 | 8 |
| C4 | Gerenciado / esforço operacional (time pequeno) | 4.2 "serviços gerenciados" | 14 | 12 |
| C5 | Cold start / latência | RNF desempenho | 8 | 8 |
| C6 | Streaming / WebSocket | Conversa com o assistente | 2 | 16 |
| C7 | Limites (timeout, payload, duração de sessão) | Natureza das cargas | 5 | 8 |
| C8 | Isolamento e segurança (IAM por função/sessão) | 4.1.1, 4.1.2, invariante 4 (`api-agente` isolada) | 8 | 12 |
| C9 | Observabilidade nativa | 4.3 | 5 | 6 |
| C10 | Aderência a CQRS (escalar e permissionar command e query separadamente) | Invariante 3 | 10 | 0 |
| C11 | Portabilidade / lock-in | Risco de longo prazo | 5 | 5 |
| C12 | Maturidade do suporte em IaC (CDK/Terraform) | Item 4 (IaC) | 7 | 5 |
| | **Total** | | **100** | **100** |

Notas de 1 (ruim) a 5 (ótimo). Pontuação final = soma(nota × peso) / 100.

## 3. Opções avaliadas e fatos relevantes

| Opção | Modelo de cobrança e piso | Fatos que pesam (2026) |
|---|---|---|
| **Lambda + API Gateway HTTP API** | Lambda: US$ 0,20/M req + US$ 0,0000133334/GB-s (arm64), cota gratuita de 1 M req e 400 mil GB-s/mês. HTTP API: US$ 1,00/M (US$ 1,59 em São Paulo). **Piso: US$ 0** | Timeout de integração do HTTP API 30 s; payload síncrono da Lambda 6 MB; autorizador JWT nativo (Cognito); timeout da Lambda (agora chamada *Event Function*) subiu para 30 min em nov/2026; streaming disponível em todas as regiões comerciais desde abr/2026 |
| **Lambda + Function URL** | Só Lambda (URL sem custo). **Piso: US$ 0** | Suporta response streaming (até 200 MB). Atrás do CloudFront com OAC, `POST`/`PUT` exigem que o cliente envie `x-amz-content-sha256`; sem autorizador, throttling ou roteamento gerenciados |
| **Lambda Web Functions** (lançado em 12/10/2026) | US$ 0,30/M req + CPU ativa + memória durante a vida do ambiente. **Piso: US$ 0** (escala a zero) | Servidor HTTP padrão (Node.js 24 arm64), até 128 req concorrentes por ambiente, streaming (SSE), timeout até 900 s, **sem WebSocket**; origem do CloudFront com OAC sem exigir hash do corpo. **Só em 5 regiões no lançamento; não estava em `sa-east-1`** (confirmar `us-east-1`, a região primária, antes de adotar) |
| **Lambda Managed Instances** | EC2 + 15% de taxa de gestão + US$ 0,20/M req. **Piso: instâncias sempre ligadas** | Bom para carga alta e estável com Savings Plans; não atende "custo zero sem uso". Fica como opção de otimização futura |
| **ECS Fargate + ALB** | arm64: ~US$ 0,03238/vCPU-h + US$ 0,00356/GB-h; ALB ~US$ 16/mês + LCU. **Piso: ~US$ 45-70/mês por serviço com 2 tarefas para alta disponibilidade** | Sem cold start; requer VPC (e NAT ou endpoints, ou IPv4 público por tarefa); escala em minutos |
| **ECS Express Mode** (substituto indicado para App Runner) | Sem taxa própria; paga Fargate + ALB (compartilhável por até 25 serviços). **Piso: igual ao Fargate** | Não escala a zero; simplifica a configuração do Fargate |
| **Fargate Spot** | Até ~70% de desconto sobre Fargate. **Piso: igual ao Fargate, dependente** | Tarefas podem ser interrompidas com 2 min de aviso; não serve como única capacidade de produção |
| **App Runner** | Por vCPU/GB provisionados. **Piso: > 0** | **Fechado para novos clientes desde 30/04/2026**; sem novas funcionalidades. **Eliminado** |
| **EKS (+ Fargate ou Karpenter)** | US$ 0,10/h por cluster (~US$ 73/mês; US$ 438 em suporte estendido) + nós. **Piso: ~US$ 73/mês + nós** | Máxima portabilidade, mas operação de Kubernetes para um time de 1 pessoa |
| **Lightsail containers** | A partir de US$ 7/mês por nó (nano). **Piso: US$ 7/mês por serviço** | Escala manual por número de nós; integração limitada com IAM/VPC/observabilidade |
| **Bedrock AgentCore Runtime** (só para o agente) | Por segundo: CPU ativa (sem cobrar espera de I/O) + memória da sessão. microVM v1 ~US$ 0,0895/vCPU-h e US$ 0,00945/GB-h; tabela atual (microVM v2) US$ 0,1276/vCPU-h e US$ 0,0169/GB-h (arm). **Piso: US$ 0** | MicroVM isolada **por sessão**; sessões de até 8 h (ociosidade padrão 15 min, configurável); HTTP com streaming e **WebSocket bidirecional**; autorizador JWT de entrada (Cognito); disponível em `sa-east-1` desde mai/2026 (Runtime v2 ainda não listado lá); observabilidade OTel integrada |

## 4. Matriz — serviços CQRS

| Opção | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 | C11 | C12 | **Total** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Peso | 16 | 10 | 10 | 14 | 8 | 2 | 5 | 8 | 5 | 10 | 5 | 7 | |
| **Lambda + HTTP API** | 5 | 3 | 5 | 5 | 4 | 2 | 4 | 5 | 5 | 5 | 3 | 5 | **4,51** |
| Lambda + Function URL | 5 | 4 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 5 | 4,28 |
| Lambda Web Functions | 4 | 4 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 2 | 3,96 |
| ECS Express Mode | 1 | 5 | 4 | 4 | 5 | 5 | 5 | 3 | 4 | 3 | 5 | 4 | 3,64 |
| ECS Fargate + ALB | 1 | 5 | 4 | 3 | 5 | 5 | 5 | 3 | 4 | 3 | 5 | 5 | 3,57 |
| Fargate Spot + ALB | 1 | 5 | 4 | 3 | 4 | 5 | 5 | 3 | 4 | 3 | 5 | 5 | 3,49 |
| App Runner | 2 | 3 | 4 | 4 | 4 | 3 | 4 | 3 | 3 | 3 | 4 | 3 | 3,26 (eliminado) |
| EKS | 1 | 4 | 5 | 1 | 4 | 5 | 5 | 3 | 3 | 3 | 5 | 4 | 3,09 |
| Lightsail containers | 2 | 2 | 2 | 4 | 5 | 3 | 4 | 2 | 2 | 2 | 4 | 2 | 2,74 |

Justificativa das notas que decidem:
- **C1**: só as variantes Lambda chegam a US$ 0 parado. Web Functions perde 1 ponto porque a memória é cobrada durante a vida do ambiente (inclusive entre requisições).
- **C2**: Lambda + API Gateway custa ~US$ 1,87 por milhão de requisições (seção 6); containers ficam mais baratos com tráfego alto e constante.
- **C8 e C10**: com Lambda, o lado command e o lado query de cada serviço são **funções separadas, com roles IAM separadas** (command: escrita na própria tabela + `events:PutEvents`; query: só leitura das projeções). Em containers, a separação existe, mas cada lado vira mais uma tarefa sempre ligada (dobra o piso).
- **C11**: Lambda prende ao modelo de evento da AWS; mitigação: handlers finos sobre um núcleo de domínio sem dependência de AWS (portas e adaptadores), o que permite mover um serviço para container sem reescrever regra de negócio.
- **C12**: Web Functions é de outubro de 2026; suporte em CDK/Terraform ainda incipiente.

## 5. Matriz — `api-agente`

| Opção | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C11 | C12 | **Total** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Peso | 14 | 6 | 8 | 12 | 8 | 16 | 8 | 12 | 6 | 5 | 5 | |
| **AgentCore Runtime** | 5 | 4 | 5 | 4 | 3 | 5 | 5 | 5 | 4 | 2 | 3 | **4,35** |
| Lambda + streaming via API Gateway REST | 5 | 4 | 5 | 5 | 4 | 3 | 3 | 4 | 5 | 3 | 5 | 4,16 |
| Lambda + streaming via Function URL | 5 | 5 | 5 | 4 | 4 | 3 | 4 | 3 | 4 | 3 | 5 | 4,00 |
| ECS Fargate | 1 | 4 | 4 | 3 | 5 | 5 | 5 | 3 | 4 | 5 | 5 | 3,76 |
| Lambda Web Functions | 4 | 5 | 5 | 4 | 4 | 3 | 3 | 3 | 4 | 4 | 2 | 3,68 |

(C10 tem peso 0 para o agente: ele não é um serviço CQRS; consome contratos CQRS.)

Justificativa das notas que decidem:
- **C6 (streaming/WebSocket)**: todas as opções fazem streaming de texto (SSE/chunked). Só AgentCore e Fargate oferecem **WebSocket bidirecional**, útil para voz e interrupção do assistente no futuro.
- **C7**: AgentCore mantém sessões de até 8 h; Lambda via API Gateway REST com streaming permite até 15 min por requisição (timeout ocioso de 5 min no endpoint regional), suficiente para um turno de conversa, não para uma sessão longa.
- **C8**: AgentCore isola **cada sessão em uma microVM própria** e valida o JWT do Cognito na entrada; isso reforça a invariante de isolamento do `api-agente` e a regra de agir só com as capacidades do usuário (o token do usuário é repassado às ferramentas CQRS). Lambda isola por ambiente de execução, que é reutilizado sequencialmente por usuários diferentes (exige disciplina para não vazar estado entre invocações). Web Functions processa vários usuários no mesmo processo ao mesmo tempo (nota dependente).
- **C5**: o início de sessão no AgentCore cria uma microVM; a latência precisa ser medida na PoC.
- **C11 e C12**: AgentCore é específico da AWS e mais novo (GA em out/2025). Mitigação: o agente é escrito como um **container/servidor HTTP padrão** (contrato `/invocations` + `/ping` na porta 8080), que também roda em Lambda com Lambda Web Adapter (modo streaming). Assim o plano B não exige reescrita.
- **Custo por turno** (ordem de grandeza): turno de 30 s com ~2 s de CPU efetiva e 1 GB. AgentCore ≈ US$ 0,0004-0,0008 (memória cobrada durante a sessão); Lambda 1 GB × 30 s ≈ US$ 0,0004 + API Gateway. Em ambos, o custo de compute é **uma ordem de grandeza menor que os tokens do LLM** do mesmo turno (tipicamente US$ 0,005-0,03), por isso C2 pesa pouco.
- **Margem**: AgentCore vence por ~0,2 ponto. Se portabilidade (C11) e maturidade de IaC (C12) dobrassem de peso, a Lambda passaria à frente. Por isso a recomendação é condicionada à PoC.

### PoC do AgentCore (critérios de saída)

| Critério | Aprovado se |
|---|---|
| Integração com a borda | `my-family-pal.com/agent/*` via CloudFront chega ao AgentCore (reescrita de path para `/runtimes/<arn>/invocations`, `Authorization` repassado, sem `Host` do viewer), com WAF ativo |
| Autenticação | JWT do Cognito validado na entrada; o agente recebe o token do usuário e chama `/api` em nome dele; o serviço de destino nega o que o usuário não pode |
| Latência | Início de sessão nova p95 < 2 s até o primeiro byte; turno subsequente p95 < 1 s até o primeiro token (excluindo LLM) |
| Streaming | Respostas parciais chegam ao web-app e aos apps nativos sem *buffering* intermediário |
| Custo | Custo de compute por turno < 10% do custo de tokens do mesmo turno |
| IaC | Provisionado por CDK (L1 ou construct alpha) sem passos manuais |

Se algum critério falhar, seguir com Lambda + API Gateway REST (streaming) e reavaliar AgentCore em 6 meses.

## 6. Ponto de virada Lambda × Fargate (serviços CQRS)

Hipóteses: requisição média de 100 ms com 512 MB (arm64); Fargate arm64 com 2 tarefas de 0,5 vCPU/1 GB para alta disponibilidade; preços us-east-1.

| Item | Lambda + HTTP API | Fargate (1 serviço) |
|---|---|---|
| Custo por milhão de requisições | Lambda US$ 0,20 + 0,05 GB-s × 1 M × US$ 0,0000133334 ≈ US$ 0,87; API Gateway US$ 1,00 → **~US$ 1,87/M** | ~0 marginal até a capacidade das tarefas |
| Custo fixo mensal | **US$ 0** | 2 tarefas ≈ US$ 29 + ALB ≈ US$ 16-25 (compartilhável) + IPv4 públicos ≈ US$ 7-15 → **~US$ 50-70** |
| Ponto de virada | ~US$ 60 ÷ US$ 1,87 ≈ **30-40 M req/mês por serviço** (≈ 12-15 req/s em média, 24×7) | |

Leituras:
- No volume de referência (~300 mil req/mês no total), Lambda custa centavos; Fargate custaria ~US$ 50-70 por serviço, por ambiente.
- O API Gateway é mais da metade do custo por requisição. Antes de migrar de compute, a primeira otimização em volume alto é trocar a porta de entrada (Function URL/Web Functions com OAC, ou ALB compartilhado via VPC origin do CloudFront).
- Os pontos de virada acima já estão na região primária `us-east-1`; em `sa-east-1` (avaliada e descartada no ADR-0002) se deslocariam (API Gateway mais caro favoreceria containers um pouco antes).

### Gatilhos de revisão

1. Um serviço passa de **~15 req/s em média** (ou ~40 M req/mês) por 3 meses seguidos, ou sua conta de Lambda + API Gateway passa de **~US$ 70/mês** por 3 meses.
2. Latência p99 de cold start viola o RNF de desempenho mesmo após otimização (runtime leve, SnapStart, bundle dependente).
3. Necessidade de conexões persistentes (WebSocket) nos serviços CQRS.
4. Lambda Web Functions disponível e madura na região primária `us-east-1` (confirmar): reavaliar para serviços com muitas requisições concorrentes de I/O (multi-concorrência reduz custo).
5. App Runner/ECS Express ou outra oferta passa a escalar a zero.
6. Para o agente: PoC reprovada, mudança de preço do AgentCore, ou demanda de voz/tempo real.

## 7. Como fica a implantação (resumo)

```
CloudFront /api/*  →  API Gateway HTTP API (autorizador JWT Cognito)
                        ├── /api/<servico>/v1/commands/...  →  Lambda <servico>-command  →  DynamoDB (tabela do serviço) + EventBridge
                        └── /api/<servico>/v1/queries/...   →  Lambda <servico>-query    →  DynamoDB (projeções, só leitura)
EventBridge (barramento do ambiente)  →  SQS (+DLQ)  →  Lambda <servico>-projector / consumidores
CloudFront /agent/*  →  AgentCore Runtime (sessão por conversa)  →  Bedrock (LLM)
                                                                 →  /api/... com o token do usuário
```

- Formato das rotas e dos contratos: [`03-cqrs-e-eventos`](../03-cqrs-e-eventos/README.md). Arquitetura interna: [`02-por-componente/servicos-cqrs`](../../02-por-componente/servicos-cqrs/) e [`02-por-componente/api-agente`](../../02-por-componente/api-agente/).
- Granularidade inicial: **uma função por lado por serviço** (roteamento interno por command/query). Separar um command específico em função própria só se ele precisar de memória, timeout ou permissão diferentes.
- Runtime: arm64; linguagem proposta no [ADR-0016](../02-decisoes-adr/0016-linguagem-e-runtime-do-back-end.md): **TypeScript em Node.js 26.14.0** (runtime `nodejs26.x` ou imagem de container, [ADR-0033](../02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md) e [ADR-0034](../02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md); status `proposto`), que tem partida rápida sem SnapStart. SnapStart só entraria em jogo se uma exceção em JVM (Kotlin/Java) fosse aprovada por novo ADR.
- Concorrência reservada: teto no `api-agente` e nos consumidores de fila para proteger custo e dependências.

## Perguntas em aberto

1. ~~Linguagem/runtime dos serviços CQRS e do `api-agente`~~: encaminhada — proposta de TypeScript/Node.js arm64 no [ADR-0016](../02-decisoes-adr/0016-linguagem-e-runtime-do-back-end.md), aguardando aprovação do responsável. Segue aberto apenas se o `api-agente` será exceção em Python (ver `03-arquitetura/02-por-componente/api-agente`).
2. Aceita-se o *lock-in* moderado do AgentCore em troca do isolamento por sessão e do WebSocket? (decisão final após a PoC)
3. Haverá interação por voz com o assistente no roadmap? Se sim, o peso de WebSocket aumenta.
4. ~~Região primária~~ — respondida (PQ-067): `us-east-1`; confirmar lá a disponibilidade de Lambda Web Functions e do Runtime v2 do AgentCore.

## Fontes (consultadas em 2026-12-07)

- AWS Lambda — preços: <https://aws.amazon.com/lambda/pricing/>
- Lambda response streaming 200 MB: <https://aws.amazon.com/about-aws/whats-new/2025/07/aws-lambda-response-streaming-200-mb-payloads/> e em todas as regiões comerciais: <https://aws.amazon.com/about-aws/whats-new/2026/04/aws-lambda-response-streaming/>
- Lambda Event Functions com timeout de 30 min: <https://aws.amazon.com/about-aws/whats-new/2026/11/aws-lambda-30-minute-ondemand-event-functions/>
- Lambda Web Functions: <https://docs.aws.amazon.com/lambda/latest/dg/web-functions.html>, <https://docs.aws.amazon.com/lambda/latest/dg/web-functions-how-it-works.html>, anúncio <https://aws.amazon.com/about-aws/whats-new/2026/10/aws-lambda-web-functions/>; regiões no lançamento: <https://shattered.io/aws-lambda-web-functions-launch-2026/>, <https://willpeixoto.dev/lambda-web-functions-when-to-use>
- Lambda Managed Instances: <https://docs.aws.amazon.com/lambda/latest/dg/lambda-managed-instances.html>
- API Gateway preços e cotas do HTTP API: <https://aws.amazon.com/api-gateway/pricing/>, <https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-quotas.html>
- API Gateway REST com response streaming: <https://aws.amazon.com/about-aws/whats-new/2025/11/api-gateway-response-streaming-rest-apis/>, <https://docs.aws.amazon.com/apigateway/latest/developerguide/response-transfer-mode.html>
- OAC com Lambda Function URL (exigência de `x-amz-content-sha256`): <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-lambda.html>; com Web Functions: <https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-lambda-web.html>
- AWS Fargate preços (arm64 e Spot): <https://aws.amazon.com/fargate/pricing/>
- ECS Express Mode: <https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-overview.html>, <https://aws.amazon.com/blogs/aws/build-production-ready-applications-without-infrastructure-complexity-using-amazon-ecs-express-mode/>
- App Runner fechado a novos clientes: <https://docs.aws.amazon.com/apprunner/latest/dg/apprunner-availability-change.html>
- EKS preços: <https://aws.amazon.com/eks/pricing/>
- Lightsail preços: <https://aws.amazon.com/lightsail/pricing/>
- Bedrock AgentCore preços: <https://aws.amazon.com/bedrock/agentcore/pricing/>; regiões: <https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-regions.html>, São Paulo: <https://aws.amazon.com/about-aws/whats-new/2026/05/agentcore-sao-paulo-region/>; WebSocket: <https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-get-started-websocket.html>; autenticação de entrada JWT: <https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-oauth.html>
- NAT Gateway e endpoints: <https://aws.amazon.com/vpc/pricing/>
- Aurora Serverless v2 com 0 ACU: <https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html>
