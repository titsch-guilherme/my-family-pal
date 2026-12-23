---
id: ARQ-COMP-SERVICOS-CQRS
status: proposto
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos, 03-arquitetura/01-sistema/04-dados, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0006, ADR-0010, ADR-0016, ADR-0018, ADR-0019, ADR-0020, ADR-0033]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-21
---

# Arquitetura — `servicos-cqrs`

Microsserviços de domínio com separação de commands e queries. Ficha operacional: `04-componentes/servicos-cqrs/README.md`.

| Para ver | Documento |
|---|---|
| A cadeia inteira, elo por elo, como está no código | [`narrativa-cqrs.md`](narrativa-cqrs.md) |
| O desenho dessa cadeia (draw.io, 4 páginas) | [`diagramas/`](diagramas/README.md) |

| Serviço | Módulo de origem | Slug no path | Dados principais |
|---|---|---|---|
| `servico-identidade-familia` | `01-requisitos-funcionais/01-identidade-e-familia` | `/api/family/` | Conta, família, membro, dependente, convite; gatilho de pre-token generation |
| `servico-alimentacao` | `01-requisitos-funcionais/02-alimentacao` | `/api/nutrition/` | Alimentos, catálogo base, receitas, metas de macros, cardápio |
| `servico-saude` | `01-requisitos-funcionais/03-saude-e-exercicios` | `/api/health/` | Treinos, objetivos, progresso (**sensível**) |

| Item | Definição |
|---|---|
| Compute | AWS Lambda arm64 atrás de API Gateway HTTP API (ADR-0006); análise em `03-arquitetura/01-sistema/07-infraestrutura/analise-compute-microsservicos.md` |
| Linguagem e framework | TypeScript 7.0.2 em Node 26.14.0, **Fastify 5.12.8**, arquitetura **hexagonal**, uma app por lado; entrada Lambda por `@fastify/aws-lambda` 6.4.2 ([ADR-0033](../../01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), complementa ADR-0016). Camadas e regras de dependência: [`09-modulos-e-camadas`](../../01-sistema/09-modulos-e-camadas/README.md). Casa única das versões: [`09-modulos-e-camadas` §7](../../01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma). |
| Kit compartilhado | [`@mfp/service-kit`](../../../codigo/pacotes/service-kit/README.md): factory do app, correlação/`traceparent`, autenticação por claims, erros RFC 9457, idempotência, logger pino |
| Contratos | `codigo/contratos/<servico>/` (ADR-0018); catálogo em `03-arquitetura/01-sistema/03-cqrs-e-eventos/` |
| Eventos | Outbox → DynamoDB Streams → EventBridge Pipes → barramento → SQS por consumidor (ADR-0019) |
| Dados | DynamoDB on-demand, tabelas `-write` e `-read` por serviço, chave por família (ADR-0020) |
| Código | `codigo/servicos/servicos-cqrs/<servico>/` (a partir de `_template-servico`) |

## Estrutura de um serviço (hexagonal)

Cada serviço tem dois pacotes do workspace pnpm (ADR-0034), `command-side` (`@mfp/<servico>-command`) e `query-side` (`@mfp/<servico>-query`), com a mesma estrutura de camadas. A implementação de referência, executável e testada, é o [`_template-servico`](../../../codigo/servicos/servicos-cqrs/_template-servico/README.md) (agregado genérico "Item"); o catálogo de camadas e as regras de dependência de todo o monorepo estão em [`09-modulos-e-camadas`](../../01-sistema/09-modulos-e-camadas/README.md).

```
codigo/servicos/servicos-cqrs/<servico>/
├── command-side/
│   ├── src/
│   │   ├── service-info.ts       nome, slug e major da API
│   │   ├── domain/               agregados, regras, eventos de domínio (sem AWS, sem Fastify)
│   │   ├── application/          um caso de uso por command: autoriza, aplica a regra, persiste
│   │   ├── ports/                interfaces de saída: repositório (estado + outbox + idempotência), relógio, ids
│   │   ├── adapters/
│   │   │   ├── inbound/http/     rotas Fastify (via @mfp/service-kit) e JSON Schema do contrato
│   │   │   └── outbound/
│   │   │       ├── dynamodb/     TransactWriteItems: estado + outbox + idempotência numa transação
│   │   │       ├── memory/       adaptadores em memória (testes e execução local)
│   │   │       └── outbox/       evento de domínio -> envelope CloudEvent; item do outbox (TTL)
│   │   └── main/                 config.ts, container.ts (composition root), app.ts, lambda.ts, server.ts
│   ├── scripts/build.ts          empacotamento esbuild (bundle ESM, node26)
│   └── tests/                    unidade, caso de uso, HTTP (app.inject), DynamoDB com client mockado, arquitetura
└── query-side/
    ├── src/                      mesma estrutura; application/ tem queries e o projetor;
    │   │                         adapters/inbound/{http,sqs} (API de leitura e projetor);
    │   │                         adapters/outbound/{dynamodb,memory}; main/ com lambda.ts (API) e projector-lambda.ts (SQS)
    └── tests/
```

Pontos além do template (a criar quando o serviço precisar): consumidores SQS no command-side que reagem a eventos de outros serviços emitindo commands locais (`adapters/inbound/sqs`), rotas da API administrativa como funções e `main/` próprios (`admin-command-api`, `admin-query-api`) e, no serviço de identidade, o gatilho de pre-token generation.

Regras (verificadas por `tests/architecture.test.ts` de cada lado):
- `domain/`, `application/` e `ports/` não importam Fastify, `@fastify/*`, AWS SDK, pino, `adapters/` nem `main/`; do `@mfp/service-kit` só entram `import type` e os subpaths puros `@mfp/service-kit/errors` e `@mfp/service-kit/authz`. O domínio só depende de si mesmo e de `errors`. Isso permite trocar o compute de um serviço sem reescrever regras (ADR-0006, ADR-0033).
- O AWS SDK v3 só existe em `adapters/outbound/dynamodb/`; só `main/` conhece adaptadores concretos.
- Cada função tem **role IAM própria**: command escreve só na tabela `-write` do serviço; query/projetores leem/escrevem só a `-read`; ninguém acessa tabela de outro serviço.
- Autorização em todo handler (pertença à família, papel, responsável), mesmo com o autorizador JWT na borda (ver `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`).
- Rotas administrativas são funções separadas, ligadas à **API administrativa** (`admin.D/api`, ADR-0003), com `actor.type=admin` e motivo obrigatório; nomes de operação prefixados por `Admin` (`/api/<slug>/v<major>/queries|commands/Admin<Nome>`), convenção em [`03-cqrs-e-eventos`, seção 2.2](../../01-sistema/03-cqrs-e-eventos/README.md#22-rotas-administrativas-backoffice).
- Operações que passem do timeout de integração do HTTP API (30 s) viram assíncronas (command aceita, evento conclui) — candidato: `CMD-GenerateWeeklyMenu`.

## Composition root, execução local e Lambda

| Item | Definição |
|---|---|
| `main/container.ts` | Composition root dos artefatos AWS (entradas Lambda): só DynamoDB, SES e KMS, carregados por import dinâmico; recusa `STORE=memory`. Aceita *overrides* (testes e composição local) |
| `main/local.ts` | Composition root local (ADR-0067), usado só pelo `server.ts` e pelos testes: adaptadores em memória, sementes, cifra local e a identidade `x-dev-actor` (`@mfp/service-kit/local`). Nenhuma entrada Lambda o importa; `scripts/lambda-guard.ts` falha o build se ele (ou `adapters/outbound/memory`) entrar num bundle |
| `main/app.ts` | `buildApp(container)`: `createServiceApp` (service-kit) + registro das rotas do lado. Mesmo app em Lambda, local e testes |
| `main/lambda.ts` | `awsLambdaFastify(app)` (`@fastify/aws-lambda` 6.4.2) para API Gateway HTTP API (payload v2). O app nasce uma vez por instância (cold start); as claims do autorizador JWT chegam ao plugin de autenticação por `request.awsLambda`. O projetor tem entrada própria (`projector-lambda.ts`, handler SQS com falhas parciais), sem Fastify |
| `main/server.ts` | Execução local: `node --watch src/main/server.ts` (Node 26 remove os tipos; sem build). Autenticação de desenvolvimento por `x-dev-actor`, só fora de `prod` |
| Empacotamento | esbuild: um bundle ESM por função (`pnpm build`), necessário porque os pacotes internos são TypeScript source-first e o Node não remove tipos em `node_modules`. O IaC pode usar `NodejsFunction`. Plano B se o runtime `nodejs26.x` não estiver disponível em `us-east-1` (região primária, ADR-0002): imagem de container Lambda arm64 com Node 26.14.0, mesma entrada (ADR-0033) |
| Configuração | Variáveis de ambiente definidas no IaC: `SERVICE_ENV`, `STORE`, `TABLE_NAME`, `PSEUDONYM_SECRET`, `SERVICE_VERSION`, `LOG_LEVEL` |

## Transporte, validação e idempotência

- **Validação de entrada: JSON Schema do contrato + Ajv nativo do Fastify (não zod).** O ADR-0018 faz do JSON Schema (`codigo/contratos/<servico>/...`) a fonte dos contratos, compartilhada com os clientes e com o catálogo de ferramentas do assistente (`x-assistant.*`); validar com o mesmo schema evita uma segunda definição em zod que poderia divergir, não acrescenta dependência nem cold start e produz os erros no formato único do kit. Os tipos TypeScript saem dos schemas quando o gerador do ADR-0018 existir; enquanto isso o template guarda o schema ao lado da rota. zod 4.6.7 fica reservado a validações internas fora de contrato.
- **Idempotência:** `Idempotency-Key` obrigatório em commands (`400` se ausente). O `service-kit` consulta antes e reproduz a resposta original; o adaptador DynamoDB grava a chave (`IDEMP#<userId>#<key>`, escopo por usuário, TTL 24 h) **na mesma transação** do estado e do outbox, o que torna a corrida entre duas requisições iguais segura (a transação cancela e a segunda reproduz a primeira). Mesma chave com corpo diferente: `409`.
- **Erros:** RFC 9457 em tudo (`type` `https://my-family-pal.com/errors/<code>`, `correlationId`, `traceId`, `errors[]` com JSON Pointer). Exceção não prevista vira `500` genérico.
- **Autorização:** claims do autorizador (`mfp:uid`, `mfp:memberships`) viram `request.actor`; o handler decide (pertença à família do corpo/consulta) e, quando a decisão não puder tolerar claims desatualizadas, confronta com a projeção de membros do próprio serviço.

## Particularidades por serviço

| Serviço | Particularidade |
|---|---|
| identidade-familia | Gatilho **pre-token generation** do Cognito (lê a projeção `UserMembershipsView`); `QRY-GetInvitePreview` é a única rota sem login (exceção a registrar no API Gateway e no WAF); agendamento de expiração de convites (EventBridge Scheduler ou TTL + Streams) |
| alimentacao | Integração com a base de alimentos/código de barras (`03-arquitetura/01-sistema/06-integracoes`: USDA FoodData Central e Open Food Facts primeiro, TACO/TBCA depois, PQ-147); quantidades em SI, conversão de unidades só na apresentação, cache no `FoodBase`; projeção de membros vinda de eventos de identidade; geração do cardápio possivelmente assíncrona e, se usar LLM, via chamada própria ao Bedrock (pergunta 2) |
| saude | Tabelas com CMK; eventos sem valores de medidas (por referência); autorização por família: adultos veem e editam os dados uns dos outros, dependentes pelos responsáveis e por si mesmos (PQ-028/PQ-144; ver `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`); medidas em SI; exclusão de conta apaga os dados do usuário na família (PQ-030) |

## Comunicação

- Entrada: HTTP (commands/queries) e SQS (eventos). Saída: eventos pelo outbox.
- Nenhuma chamada síncrona entre serviços (exige ADR).
- O `api-agente` é tratado como cliente comum, com o token do usuário.

## Observabilidade

Logger **pino** (nativo do Fastify, ADR-0033 — ajusta o "Powertools Logger" do ADR-0010) configurado pelo `service-kit` com os campos obrigatórios de [`padroes-obrigatorios.md`](../../01-sistema/08-observabilidade-e-feature-toggles/padroes-obrigatorios.md): `service`, `side`, `env`, `version`, `trace_id`, `span_id`, `request_id`, `correlation_id`, `operation`, `outcome`/`error_code`, `actor_hash`/`family_hash` (HMAC; nunca o id em claro), com redação na origem e escrita síncrona em stdout. `traceparent` e `X-Correlation-Id` entram na requisição, voltam na resposta e vão para o envelope dos eventos (`correlationid`, `causationid`, `traceparent`). Métricas EMF e tracing com Powertools for TypeScript (Metrics/Tracer 2.37.0), alarmes de DLQ e de erro por função: ADR-0010, ADR-0011. Ver [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

## CI e testes

Convenção em [ADR-0036](../../01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (proposto).

| Item | Definição |
|---|---|
| Workflow | `.github/workflows/ci-servicos.yml` com **matriz por serviço** (`servico-identidade-familia`, `servico-alimentacao`, `servico-saude`, mais o `_template-servico`), filtro de caminho `codigo/servicos/servicos-cqrs/**` e `codigo/pacotes/service-kit/**`; só os serviços alterados entram na matriz (mudança no `service-kit` roda todos). `ci-contratos.yml` valida `codigo/contratos/**` e roda os serviços que dependem do contrato alterado. Usa `_node.yml` |
| Na CI | Tudo: checagem de arquitetura (`lint`), `typecheck`, testes de domínio/aplicação, testes HTTP com `app.inject` e adaptadores em memória, testes do adaptador DynamoDB contra DynamoDB local (container no runner), `build` (esbuild) |
| Só local | Nada obrigatório |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md` (Definition of Done: contrato no catálogo e em `codigo/contratos/`, idempotência, autorização, logs sem PII) |
| Deploy | `deploy-dev.yml` após merge (só os serviços que mudaram) e `deploy-prod.yml` com aprovação manual no environment `prod`, via `_cdk-deploy.yml` |
| Ambiente local completo | Cada serviço roda com `main/server.ts` (`STORE=memory` ou DynamoDB local), autenticação de desenvolvimento por `x-dev-actor`; eventos entre serviços e o login local seguem o [ADR-0035](../../01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) (proposto) |

## Perguntas em aberto

1. Novos módulos da visão de longo prazo (calendário, tarefas, finanças...) viram novos serviços ou cabem nos existentes? Critério proposto: um serviço por módulo de `01-requisitos-funcionais`.
2. O planejamento do cardápio semanal usa otimização determinística, LLM ou ambos? Se usar LLM fora do `api-agente`, exige ADR (outro ponto de envio de dados ao modelo).
3. O runtime gerenciado `nodejs26.x` está disponível em `us-east-1` (região primária, ADR-0002) e com que versão de patch? Verificar antes do primeiro deploy; se não, usar imagem de container Lambda (plano B do ADR-0033).
4. O gerador de tipos a partir dos schemas de `codigo/contratos` (ADR-0018) e o formato de publicação dos schemas (subpath exports de `@mfp/contracts`, `ServiceSlug` aberto para novos serviços) ainda não existem; o template mantém o schema ao lado da rota até lá.
5. Powertools Metrics/Tracer (2.37.0) ainda não estão ligados no template; entram junto com o primeiro serviço real e a pilha de observabilidade.
