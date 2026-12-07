---
id: ADR-0033
status: proposto
deriva_de: [pedido do responsável na iteração 06 (itens 3 e 4; prompt a registrar em 98-prompt), ADR-0006, ADR-0007, ADR-0010, ADR-0016, ADR-0018, ADR-0034, 03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/padroes-obrigatorios.md, 02-requisitos-nao-funcionais/01-sistema/desempenho, 02-requisitos-nao-funcionais/01-sistema/manutenibilidade]
afeta: [servicos-cqrs, api-agente, codigo/servicos, codigo/pacotes/service-kit, codigo/infra, 06-qualidade/estrategia-de-testes, 07-devops/ci-cd]
atualizado: 2026-12-07
---

# ADR-0033 — Microsserviços: Fastify 5.12.8 em Node 26.14.0, hexagonal, em Lambda via `@fastify/aws-lambda`; template de serviço

Relação: **complementa** o [ADR-0006](0006-compute-servicos-cqrs-lambda.md) (compute: Lambda + HTTP API, uma função por lado) e o [ADR-0016](0016-linguagem-e-runtime-do-back-end.md) (TypeScript em Node.js arm64), escolhendo framework HTTP, estrutura interna e template. **Ajusta** o [ADR-0010](0010-logging-e-tracing.md) no item de logging: o "Powertools Logger ou equivalente" passa a ser o **pino** (logger nativo do Fastify) com os campos obrigatórios. Toolchain JS: [ADR-0034](0034-monorepo-js-pnpm-node-26.md).

## Contexto

- O responsável pediu (iteração 06) microsserviços em **Node v26.14.0 + Fastify 5.12.8**, com **arquitetura hexagonal**, e um **template** para criar serviços.
- ADR-0006 manda rodar cada serviço CQRS como duas funções Lambda (command-side e query-side) atrás do API Gateway HTTP API com autorizador JWT, com núcleo de domínio sem dependência de AWS. ADR-0016 escolheu TypeScript com Powertools for TypeScript (logs, métricas, tracing, idempotência).
- Os contratos são RPC sobre HTTP (`POST /api/<slug>/v<major>/commands/<Name>`, `GET /api/<slug>/v<major>/queries/<Name>`), com `Idempotency-Key`, `X-Correlation-Id`, `traceparent` e erros RFC 9457 (ADR-0018, [`03-cqrs-e-eventos`](../03-cqrs-e-eventos/README.md)).
- Os padrões de telemetria exigem logs JSON com campos obrigatórios (`timestamp`, `level`, `service`, `env`, `version`, `trace_id`, `span_id`, `request_id`, `message`, `operation`, `outcome`, `actor_hash`/`family_hash`) e redação na origem ([`padroes-obrigatorios.md`](../08-observabilidade-e-feature-toggles/padroes-obrigatorios.md)).
- O `api-agente` é um servidor HTTP em container com contrato do AgentCore (`/invocations`, `/ping`, porta 8080), executável em Lambda via Lambda Web Adapter (ADR-0007), isolado dos serviços (invariante 4).

## Decisão

### 1. Fastify como framework HTTP, um app por lado

- **Fastify 5.12.8** em **Node 26.14.0**, TypeScript 7.0.2.
- **Um app Fastify por lado** (`command-side` e `query-side` continuam pacotes e funções separados, ADR-0006). Cada app registra só as rotas do seu lado.
- Entrada Lambda: **`@fastify/aws-lambda` 6.4.2** (`lambda.ts`) adapta o evento do HTTP API ao app. Execução local e testes: `server.ts` (`app.listen`) e `app.inject()`. Consumidores de eventos (SQS) e projeções são handlers Lambda próprios que chamam os mesmos casos de uso, sem Fastify.
- Artefato de deploy: bundle por função (ex.: esbuild via `NodejsFunction` do CDK), porque os pacotes internos são source-first em TypeScript (ADR-0034) e o Node não remove tipos de arquivos dentro de `node_modules`.

### 2. Arquitetura hexagonal por lado

```
<servico>/{command-side,query-side}/src/
├── domain/        agregados, value objects, regras RN-*, eventos de domínio (sem AWS, sem Fastify)
├── application/   handlers de command/query = casos de uso; dependem de domain e de ports
├── ports/         interfaces de saída (repositório, outbox, idempotência, relógio, ids)
├── adapters/
│   ├── inbound/   http (rotas Fastify por contrato), sqs (consumidores de eventos)
│   └── outbound/  dynamodb (estado + outbox na mesma transação), leitura de projeções
└── main/          composition root: container.ts (liga portas a adaptadores), lambda.ts, server.ts
```

Regras: `domain` e `application` não importam Fastify, AWS SDK v3 nem pino; AWS SDK só em `adapters/outbound`; só `main/` conhece implementações concretas. Verificação por teste de arquitetura ([`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras)).

### 3. `@mfp/service-kit` (`codigo/pacotes/service-kit`)

Kit técnico compartilhado pelos serviços: factory do app Fastify; plugin de contexto (`X-Correlation-Id`, `traceparent`, `request_id`); contexto de autenticação a partir das claims do autorizador JWT (`familyId`, papel) — **o serviço continua sendo quem autoriza**; porta de idempotência; handler de erro RFC 9457 (`application/problem+json`, com `trace_id`); configuração do logger. Não contém regra de negócio de nenhum serviço.

### 4. Logging com pino (muda a biblioteca, não o padrão)

- O logger é o **pino** nativo do Fastify, configurado pelo `@mfp/service-kit` para emitir exatamente os campos obrigatórios de `padroes-obrigatorios.md`: `message` como chave da mensagem, `level` em maiúsculas, `timestamp` ISO 8601 UTC, campos base `service`/`env`/`version`, e por requisição `trace_id`, `span_id`, `request_id` (`awsRequestId`), `operation`, `outcome`/`error_code`, `actor_hash`/`family_hash` (HMAC).
- Redação na origem: allowlist de campos e `redact` de `Authorization`, `Cookie` e corpo; log de payload continua proibido.
- Escrita **síncrona em stdout**, sem *transports* em worker thread (a Lambda congela o ambiente ao fim da invocação e logs assíncronos podem se perder).
- **Por que trocar o Powertools Logger:** o Fastify já cria um logger filho por requisição com `request_id` e o usa em hooks, erros e plugins; usar outro logger duplicaria contexto ou perderia os logs internos do framework. O mesmo código roda fora da Lambda (`server.ts`, testes, `api-agente` em container). O ADR-0010 já admitia "ou equivalente".
- **Mantidos:** Powertools for TypeScript **Metrics** (EMF) e **Tracer** 2.37.0 quando aplicável; a idempotência é uma porta do `service-kit` (pode usar Powertools Idempotency como adaptador).

### 5. Validação de entrada

O JSON Schema do contrato em `codigo/contratos/` (ADR-0018) é a fonte. O template escolhe como aplicá-lo na borda (schema de rota do Fastify, validado por Ajv, ou zod derivado/espelhado do contrato) e registra a escolha e a justificativa em `03-arquitetura/02-por-componente/servicos-cqrs`. Qualquer que seja a biblioteca, o teste de contrato (2.5 de [`06-qualidade/estrategia-de-testes`](../../../06-qualidade/estrategia-de-testes/README.md)) é o mesmo.

### 6. Template de serviço

`codigo/servicos/servicos-cqrs/_template-servico/{command-side,query-side}` contém a estrutura acima, um command e uma query de exemplo, `lambda.ts`/`server.ts`/`container.ts`, testes com Vitest + `app.inject()` e README. Novo serviço = copiar o template, renomear (`@mfp/<servico>-command`/`-query`), registrar os contratos e criar a pilha CDK (receita "Novo microsserviço" do `AGENTS.md`). O template é pacote do workspace (ADR-0034) e passa por typecheck e testes no CI, para não envelhecer.

### 7. `api-agente`: também Fastify + hexagonal, isolado

Recomendação: **sim**. O `api-agente` usa Fastify 5.12.8 com as mesmas camadas, mas é um **app próprio e isolado**:

- Rotas `/invocations` e `/ping`, `app.listen` na **porta 8080** (contrato do AgentCore). No plano B (Lambda), roda com **Lambda Web Adapter**, não com `@fastify/aws-lambda`, para manter o mesmo servidor HTTP e o streaming de resposta (ADR-0007).
- Pode reutilizar as partes genéricas do `@mfp/service-kit` (logger, correlação, erros RFC 9457) e `@mfp/contracts`; **não** importa código de nenhum serviço CQRS e não usa o plugin de autenticação por claims do API Gateway: a autenticação de entrada é própria (autorizador JWT do AgentCore) e o token do usuário é repassado às ferramentas (ADR-0017).
- Portas de saída: LLM (Bedrock), ferramentas (cliente HTTP dos contratos CQRS com lista de hosts permitidos), armazenamento de conversas e auditoria.

### 8. Runtime Node 26 na Lambda

O runtime gerenciado **`nodejs26.x`** foi anunciado pela AWS em 2026-11-20 ([anúncio](https://aws.amazon.com/about-aws/whats-new/2026/11/aws-lambda-nodejs-26/); prévia pública desde agosto/2026) para as regiões onde há Lambda (Event e Web Functions), com suporte previsto até abril de 2029; o anúncio não lista regiões. Mesmo assim, fica como **risco a verificar antes do primeiro deploy** em `sa-east-1`: (a) criar uma função `nodejs26.x` arm64 na conta `dev`; (b) confirmar a constante no AWS CDK usado (ou declarar `new Runtime('nodejs26.x', RuntimeFamily.NODEJS)`); (c) testar Powertools 2.37.0 no runtime.

- No runtime gerenciado, a AWS atualiza o patch/minor do Node 26 automaticamente; a versão em produção é "26.x", não exatamente 26.14.0. Para fixar, usar o *runtime management* em modo manual ou o plano B.
- **Plano B:** **imagem de container Lambda** (arm64) com Node 26.14.0 fixado, no ECR da conta, mesma entrada `lambda.ts` (Runtime Interface Client). Custos: imagem para manter e varrer, cold start um pouco maior.

## Alternativas consideradas

| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| **Handlers Lambda puros + Middy** | Menor cold start e bundle; Powertools integra como middleware | Sem servidor local nem `inject`; roteamento e erros à mão; diverge do `api-agente` | Não escolhido: pedido do responsável e um modelo único de app HTTP |
| **Express** | Mais conhecido | Mais lento, tipagem fraca, sem schema de rota nem logger estruturado nativo | Descartado |
| **Hono** | Leve, adaptador Lambda, Web Standards | Ecossistema de plugins menor; pedido explícito de Fastify | Alternativa viável se cold start virar problema |
| **NestJS** | Estrutura e DI prontas | Pesado (cold start, reflexão); depende de decorators com metadados, que o type stripping do Node e `erasableSyntaxOnly` não suportam (ADR-0034) | Descartado |
| **Um app Fastify por serviço** (command + query juntos) | Menos funções | Fere ADR-0006 (roles IAM separadas e escalas independentes por lado) | Descartado |
| **Powertools Logger** (em vez de pino) | Contexto Lambda automático (`cold_start`, `function_name`, `xray_trace_id`) | Fastify já tem pino por requisição; dois loggers ou perda dos logs do framework | Substituído por pino com os mesmos campos; `cold_start` vem da métrica do Powertools Metrics |
| **`api-agente` com outro framework ou em Python** | Ecossistema de agentes | Dois modelos de serviço; Python exige exceção ao ADR-0016 | Mantido em aberto em `02-por-componente/api-agente` |

## Consequências

- (+) Mesmo modelo de serviço (app Fastify hexagonal) para CQRS e `api-agente`; `server.ts` permite rodar e depurar localmente sem emulador de Lambda.
- (+) Testes rápidos com `app.inject()` sem rede; casos de uso testados sem Fastify.
- (+) Mudar o compute (ex.: Lambda Web Functions, gatilho de revisão do ADR-0006) exige só outro `main/`: o app Fastify já é um servidor HTTP padrão.
- (−) Cold start um pouco maior que handlers puros (inicializar Fastify e plugins): medir contra RNF-DESEMP-001/002 e manter plugins mínimos.
- (−) A configuração do pino precisa reproduzir os campos que o Powertools Logger dava de graça; um teste de formato de log no `service-kit` vira obrigatório.
- (−) Risco do runtime `nodejs26.x` em `sa-east-1` até a verificação acima.
- Documentos atualizados: [`padroes-obrigatorios.md`](../08-observabilidade-e-feature-toggles/padroes-obrigatorios.md) e [`08-observabilidade-e-feature-toggles/README.md`](../08-observabilidade-e-feature-toggles/README.md) (logger); arquitetura interna em `03-arquitetura/02-por-componente/servicos-cqrs` e `api-agente`.

## Perguntas em aberto

1. `nodejs26.x` gerenciado em `sa-east-1`: confirmar na conta `dev` e decidir entre runtime gerenciado (patch automático) e imagem de container (versão exata).
2. Validação de entrada: schema de rota do Fastify (Ajv) a partir dos JSON Schema dos contratos, ou zod? (decisão do template, a registrar no componente)
3. O `api-agente` adota Fastify (recomendação deste ADR) ou continua aberto à exceção em Python do ADR-0016?
4. Formato de log da Lambda (texto × JSON nos *logging controls*) para não reembrulhar as linhas já em JSON do pino: confirmar no template.
