---
id: ARQ-OBS-PADROES
status: proposto
deriva_de: [ARQ-OBS, 02-requisitos-nao-funcionais/01-sistema/observabilidade, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-13
---

# Padrões obrigatórios de telemetria

Aplicam-se a todos os componentes. Decisões em [ADR-0010](../02-decisoes-adr/0010-logging-e-tracing.md) (logger ajustado pelo [ADR-0033](../02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md)), [ADR-0011](../02-decisoes-adr/0011-metricas-alertas-e-dashboards.md) e [ADR-0014](../02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md). Voltar para o [`README.md`](README.md).

## 1. Logs estruturados em JSON

- Uma linha = um objeto JSON. Biblioteca padrão nos serviços CQRS e no `api-agente` (apps Fastify em Node 26): **pino**, o logger nativo do Fastify, configurado pelo `@mfp/service-kit` para emitir os campos abaixo (`message` como chave da mensagem, `level` em maiúsculas, `timestamp` ISO 8601), com escrita síncrona em stdout e `redact` de `Authorization`/`Cookie`/corpo ([ADR-0033](../02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md)). Lambdas sem Fastify (consumidores SQS, gatilhos do Cognito) usam a mesma configuração do `service-kit`. O Powertools Logger deixou de ser o padrão porque o Fastify já cria um logger por requisição; Powertools **Metrics** e **Tracer** continuam.
- Campos obrigatórios:

| Campo | Descrição |
|---|---|
| `timestamp` (ISO 8601 UTC), `level` (`DEBUG`/`INFO`/`WARN`/`ERROR`) | Padrão |
| `service` | Nome do componente (`servico-alimentacao`, `api-agente`, ...) |
| `env` | `dev`, `prod`, `test`... (parâmetro de ambiente) |
| `version` | Versão/commit implantado |
| `trace_id`, `span_id` | Do contexto W3C (ver seção 2) |
| `request_id` | `awsRequestId` da Lambda ou id do API Gateway |
| `message` | Mensagem curta, sem dados pessoais |
| `operation` | Command/query/ferramenta (ex.: `CreateRecipe`) |
| `outcome` | `ok`, `rejected`, `error` e `error_code` quando houver |
| `actor_hash` / `family_hash` | Identificadores **pseudonimizados** (HMAC com segredo por ambiente), nunca o e-mail ou o `sub` Cognito em texto claro |

- Nível padrão: `INFO` em prod, `DEBUG` só por flag temporária com expiração (ver [`feature-toggles.md`](feature-toggles.md)). Log de payload completo é proibido.
- Access log do API Gateway em JSON, com os mesmos `trace_id` e `request_id`.

## 2. Correlação ponta a ponta (trace id)

Contrato: **W3C Trace Context** (`traceparent`) é o formato canônico entre componentes. O X-Ray usa `X-Amzn-Trace-Id`; o ADOT/OTel converte entre os dois e as bibliotecas registram o id nos logs.

| Salto | Mecanismo |
|---|---|
| App mobile / web → CloudFront → API Gateway | Cliente cria `traceparent` por requisição (interceptor HTTP; RUM faz isso no web com X-Ray habilitado). CloudFront e API Gateway devem repassar o header (política de origin request) |
| API Gateway → Lambda de serviço | Active Tracing + contexto na invocação |
| `api-agente` → serviços CQRS | O agente abre um trace por turno de conversa e propaga `traceparent` em **toda** chamada de ferramenta (comando/query). Os serviços continuam o trace; o `trace_id` do turno é registrado em cada log |
| Serviço → EventBridge/SQS → consumidor | `traceparent` em atributo do evento/mensagem (campo reservado no envelope definido em `codigo/contratos/`); o consumidor cria span *linked* (processamento assíncrono não é filho síncrono) |
| LLM (Bedrock) | Span com modelo, tokens e latência; sem prompt/resposta no atributo do span (ver seção 5) |
| Apps → Crashlytics | Chave customizada `last_trace_id` atualizada a cada requisição, para ligar crash ao backend |

Todo erro retornado ao cliente inclui `trace_id` (sem detalhes internos) para suporte ("informe este código").

## 3. Retenção curta e custo controlado

| Item | `dev` | `prod` |
|---|---|---|
| Log groups de aplicação (Lambda, API Gateway) | 14 dias (RNF-CUSTOS-007) | 30 dias |
| Logs de depuração/alto volume | 3 dias, classe Infrequent Access | 7-14 dias, Infrequent Access |
| Traces X-Ray | padrão do serviço (30 dias) | idem |
| Métricas CloudWatch | padrão (15 meses, agregação automática) | idem |
| Trilhas de auditoria (CloudTrail org., Config) | conforme `mfp-security` | 1 ano (proposto; S3 com ciclo de vida; ver RNF de privacidade/conformidade) |
| CloudWatch RUM | 30 dias | 30 dias |
| GA4 (propriedade por ambiente) | 2 meses (mínimo do GA4) | 2 meses |

Regras:
- IaC cria **todo** log group com `retentionInDays`; um teste de política (cdk-nag/cfn-guard/Config rule) falha o pipeline se houver log group sem retenção.
- Orçamento mensal e alarme de custo por conta; métrica `IncomingBytes` do CloudWatch Logs com alarme de pico (detecta loop de log).
- Cardinalidade de métricas: dimensões somente de conjunto pequeno e fixo (`service`, `env`, `operation`, `outcome`, `tool`). **Nunca** `user_id`, `family_id`, e-mail ou texto livre como dimensão.

## 4. Amostragem de traces

| Fluxo | Regra inicial |
|---|---|
| Requisições CQRS comuns | `dev`: 100%. `prod`: regra X-Ray 1 req/s reservado + 10% do excedente (RNF-CUSTOS-007); erros sempre amostrados; aumentar temporariamente via regra, nunca via código |
| `api-agente` (turnos de conversa) | 100% enquanto o volume for baixo (custo de traces é desprezível); reduzir quando exceder ~1 milhão de traces/mês |
| Requisições com erro ou latência alta | Registrar sempre os spans de erro (a amostragem por cabeça do X-Ray não garante; por isso todo erro também gera log com `trace_id`) |
| RUM web | 100% das sessões com erro; 10-100% das demais (parâmetro por app monitor e ambiente) |
| Mobile (Performance Monitoring) | Padrão do Firebase (amostragem automática) |

## 5. Dados pessoais e de saúde fora da telemetria

Mesmo princípio vale para logs, spans, métricas, RUM, Crashlytics, Analytics e flags.

- **Proibido**: e-mail, telefone, nome, tokens (JWT, refresh), cabeçalho `Authorization`, medidas corporais, peso, dieta, alimentos de um membro identificado, metas de macros, qualquer dado de saúde; **conteúdo das mensagens** do usuário e do assistente (prompt/resposta) em logs de produção.
- **Permitido**: ids pseudonimizados, códigos de operação, contagens, durações, tamanhos, versões, tipo de erro, nome da ferramenta chamada, tokens consumidos.
- Redação na origem: allowlist de campos no Logger (não blocklist); middleware que remove `Authorization`, `Cookie` e o corpo das requisições; CloudWatch Logs **Data Protection policies** (US$ 0,12/GB escaneado) como rede de proteção em prod, não como primeira linha.
- Mobile: Crashlytics sem `setUserId` com e-mail; usar id pseudonimizado. Analytics: sem ID de publicidade, consentimento explícito (LGPD), eventos sem valores de saúde. Mensagens de exceção não podem embutir dados do usuário.
- Web (RUM): desativar captura de URL com tokens/parâmetros sensíveis (`/invite/{token}` deve ser reduzida a `/invite/*` por regra de normalização de URL), sem gravação de sessão/replay.
- Web (GA4, [ADR-0012](../02-decisoes-adr/0012-monitoramento-mobile-e-web.md#evolução-decidida-2026-12-07)): carregado só após consentimento (Consent Mode v2, padrão `denied`); eventos e parâmetros de uma allowlist tipada em `@mfp/web-telemetry`; sem User-ID nem ids pseudonimizados; `page_view` com a rota-modelo, sem query string; Google signals e compartilhamento de dados desligados; não carregado em sessão de dependente.
- Depuração do assistente: amostra de conversas para avaliação só com consentimento explícito e fora desta telemetria (ver `06-qualidade`; decisão em aberto no RF do assistente).

## 6. Métricas de negócio e do assistente (EMF)

Namespace `MyFamilyPal/<service>`; dimensões `env`, `service`, mais as indicadas.

| Métrica | Dimensões | Fonte | Uso |
|---|---|---|---|
| `CommandAccepted` / `CommandRejected` | `operation`, `reason` (enum) | serviços | Qualidade e abuso |
| `ProjectionLagSeconds` | `projection` | consumidores de eventos | Consistência eventual (CQRS). Não conta o evento que a projeção já tinha (`result: skipped`) |
| `EventRelayFailed` | `reason` (`refused` ou o nome do erro) | comandos que publicam a cópia rápida (ADR-0019) | Quantos eventos ficaram só com o Pipe. Nada se perde; sem alarme |
| `AssistantTurnDurationMs`, `AssistantFirstTokenMs` | `channel` (app/web) | api-agente | SLO do assistente |
| `LlmInputTokens`, `LlmOutputTokens` | `model` | api-agente (e `AWS/Bedrock`) | Custo; cota por família |
| `LlmEstimatedCostUsd` | `model` | api-agente (tokens × tabela de preço em configuração) | Orçamento/alerta |
| `ToolCall` com `outcome` (`ok`,`error`,`denied`,`timeout`) | `tool` | api-agente | Falhas de ferramenta; negações de autorização do usuário |
| `ConfirmationRequested`, `ConfirmationAccepted`, `ConfirmationRejected`, `ConfirmationExpired` | `tool` | api-agente | Taxa de confirmação (aceitas/solicitadas) |
| `GuardrailBlocked` | `kind` | api-agente | Segurança do agente |
| `ConversationsStarted`, `ActiveFamilies` (diária, calculada) | — | jobs | Produto (sem identificar usuário) |
| `InviteSent` / `InviteAccepted` | `channel` | serviço de convites | Funil de convite |

## 7. Checklist por componente novo

- [ ] Logger JSON configurado com campos obrigatórios (pino via `@mfp/service-kit` no back-end, com teste de formato); `retentionInDays` no IaC.
- [ ] `traceparent` aceito e propagado (entrada e saída).
- [ ] Métricas nativas com alarmes mínimos (ver [`alertas-e-slos.md`](alertas-e-slos.md)); alarme próprio só para o que os alarmes da conta não veem, com o custo por mês no PR (ADR-0073).
- [ ] Nenhum dado proibido nos campos (revisão de PR + teste automatizado de redação).
- [ ] Flags registradas no catálogo, se houver (ver [`feature-toggles.md`](feature-toggles.md)).
- [ ] Painel do componente no dashboard do ambiente.

## 8. Onde está implementado

Implementação de 2026-12-13 (iteração 39). As decisões tomadas na implementação estão em [`2026-12-13-implementacao-observabilidade.md`](../../../08-governanca/atas-e-decisoes/2026-12-13-implementacao-observabilidade.md).

| Padrão | Onde no código |
|---|---|
| Logs JSON, campos obrigatórios, redação, pseudônimos | `codigo/pacotes/service-kit/src/logger.ts`, `plugins/request-context.ts` (inclui `xray_trace_id`), `plugins/error-handler.ts` (erro inesperado registra tipo e pilha, sem a mensagem) |
| Consumidores assíncronos (projetores) | `service-kit/src/worker.ts` (`createWorker`, `createEventConsumer`): mesmo `trace_id`, span novo, `link_span_id` do produtor, `ProjectionLagSeconds` e `ProjectionFailed` |
| Métricas EMF com dimensões permitidas | `service-kit/src/metrics.ts`; comandos emitem `CommandAccepted`, `CommandRejected` (`reason`) e `CommandFailed` |
| `traceId` no problem details | `codigo/contratos` (`ProblemDetails.traceId`), Android `core/contracts`, iOS `MFPContracts` |
| Retenção, amostragem, proteção de dados dos logs | `codigo/infra/envs/*.ts` (`observability`), `lib/observability-stack.ts`, aspecto `aspects/observability-guard.ts` |
| Alarmes e dashboards | `codigo/infra/lib/observability/alarms.ts`, `lib/monitoring-stack.ts`, alarmes por serviço em `lib/services/*-stack.ts` |
| RUM web | `codigo/pacotes/web-telemetry/src/rum`, sink `rum` em `pacotes/web-runtime`, landing em `apps/landing-page/src/app/runtime.ts` |
| Mobile: `last_trace_id` e redação na origem | Android `core/telemetry` (`SanitizingTelemetry`) e `core/networking` (`MfpHeadersPlugin`); iOS `MFPTelemetry` (`SanitizingTelemetry`) e `MFPNetworking` (`TraceparentMiddleware`) |

Pendentes: adaptadores Firebase (Crashlytics e Performance) quando os apps forem registrados no Firebase (PQ-088, PQ-055); Synthetics quando houver borda de prod; dashboards do assistente (com a `api-agente`) e de custos (PQ-038); logs dos gatilhos do Cognito.
