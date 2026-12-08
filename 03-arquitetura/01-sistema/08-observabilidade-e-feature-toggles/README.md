---
id: ARQ-OBS
status: proposto
deriva_de: [02-requisitos-nao-funcionais/01-sistema/observabilidade, 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# Observabilidade e feature toggles — critérios e escolha de ferramentas

Define os critérios iniciais (item 4.3 do pedido) e a recomendação de ferramentas para **métricas/dashboards/alertas, tracing, logging, monitoramento de frontend/mobile e feature toggles**. Metas formais (SLO/SLA, retenção, cobertura) pertencem ao RNF [`02-requisitos-nao-funcionais/01-sistema/observabilidade`](../../../02-requisitos-nao-funcionais/01-sistema/observabilidade/README.md); aqui há apenas **sugestões** que o RNF pode adotar.

Documentos desta pasta:

| Documento | Conteúdo |
|---|---|
| este `README.md` | Critérios, inventário de sinais, matriz comparativa, recomendação |
| [`padroes-obrigatorios.md`](padroes-obrigatorios.md) | Logs JSON, correlação de trace, retenção, privacidade, amostragem, métricas de negócio e do assistente |
| [`feature-toggles.md`](feature-toggles.md) | Estratégia de flags, fonte de verdade, ciclo de vida |
| [`alertas-e-slos.md`](alertas-e-slos.md) | Alertas iniciais e SLOs sugeridos |

ADRs (aprovados em 2026-12-07; ADR-0011, ADR-0012 e ADR-0014 com seção "Evolução decidida"): [ADR-0010](../02-decisoes-adr/0010-logging-e-tracing.md) logging e tracing · [ADR-0011](../02-decisoes-adr/0011-metricas-alertas-e-dashboards.md) métricas, alertas e dashboards · [ADR-0012](../02-decisoes-adr/0012-monitoramento-mobile-e-web.md) monitoramento mobile e web · [ADR-0013](../02-decisoes-adr/0013-feature-toggles.md) feature toggles · [ADR-0014](../02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md) privacidade, retenção e amostragem da telemetria.

## 1. Critérios de escolha

| # | Critério | Peso | Como medir |
|---|---|---|---|
| C1 | **Menor custo de operação com baixo volume** (inclui custo fixo mensal por seat/host/dashboard e custo de tempo de operação) | 35% | Custo mensal estimado para o cenário de referência (seção 1.1) em US$; free tier permanente conta; custo fixo > US$ 0 sem uso é penalizado (alinha com "custo tende a zero sem uso") |
| C2 | **Nativo AWS primeiro** (sem agente/servidor próprio, IAM/CloudFormation, integração automática com Lambda, API Gateway, SQS, EventBridge, DynamoDB, CloudFront) | 25% | Integração zero-config (sim/parcial/não); dados ficam na conta AWS do ambiente; provisionável via IaC |
| C3 | **Mobile: Firebase quando fizer sentido** (Crashlytics, Performance, Remote Config, Analytics) | 15% | SDK nativo Kotlin/Swift maduro; símbolos/dSYM/mapping; custo US$ 0; cumpre privacidade/LGPD (consentimento) |
| C4 | **Frontend web servido de S3/CloudFront** (sem servidor para coletar; captura de erros JS e Web Vitals; sem impacto em SEO da landing) | 10% | Funciona em SPA estática; peso do SDK (KB); suporte a source maps |
| C5 | **Esforço de adoção e operação** | 8% | Dias de integração por componente; necessidade de manutenção contínua |
| C6 | **Lock-in / portabilidade** (padrão aberto: OpenTelemetry, OpenFeature, W3C Trace Context) | 7% | Instrumentação é padrão aberto? Dados exportáveis? |

Critérios eliminatórios: dados de saúde/pessoais nos logs sem controle de redação; custo fixo por seat sem uso real; impossibilidade de provisionar por IaC por ambiente.

### 1.1 Cenário de referência para custo

Baixo volume: ~1.000 usuários ativos/mês, ~300 mil requisições de API/mês, ~20 funções Lambda ativas (serviços CQRS + `api-agente`), ~3 GB de logs/mês, ~20 mil sessões web/mês, 2 ambientes (dev quase ocioso, prod). Valores abaixo são **ordens de grandeza** (preços de tabela consultados em 2026-12-07 em `us-east-1`, a região primária aprovada — PQ-067, [ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md)). Orçamento por conta: `dev` US$ 20/mês e `prod` US$ 50/mês (PQ-068); a seção 4.3 mostra como a observabilidade cabe nele.

## 2. Inventário de sinais por componente

Legenda: **L** = logs, **M** = métricas, **T** = traces, **E** = erros/crash, **P** = performance/UX, **S** = sintético/disponibilidade, **F** = flags.

| Componente | Sinais obrigatórios | Origem / ferramenta proposta |
|---|---|---|
| `app-android` | E crash e ANR (por versão/dispositivo); P startup, tela, rede (HTTP); M eventos de produto mínimos (sem dado de saúde); F | Firebase Crashlytics, Performance Monitoring, Analytics (consentimento), Remote Config; `traceparent` injetado no cliente HTTP |
| `app-ios` | Idem Android (crash, hang, startup, rede) | Firebase Crashlytics (dSYM no CI), Performance, Analytics, Remote Config |
| `web-app` (`/app`) | E erros JS; P Web Vitals (LCP, INP, CLS), carga, XHR/fetch; T propagação de trace ao backend; F; M eventos de produto/funil (com consentimento, sem dado pessoal/de saúde; não carregado em sessão de dependente) | CloudWatch RUM (SDK web) com X-Ray habilitado; GA4 (consentimento); flags via endpoint do backend |
| `web-admin-app` (`admin.`) | E erros JS; P básico; M uso das telas (eventos mínimos); auditoria de ações (vem do backend, não do RUM nem do GA4) | CloudWatch RUM (amostragem baixa); GA4 em fluxo separado, eventos mínimos (ver perguntas); log de auditoria nos serviços |
| `landing-page` (`/`) | P Web Vitals (impacta SEO), E erros JS; S disponibilidade; M aquisição e conversão (origem/campanha, CTA, lojas) | CloudWatch RUM (sem cookies; amostragem) + Synthetics/health check; **GA4** só após consentimento (Consent Mode v2, padrão `denied`) |
| `api-agente` | L estruturado por turno de conversa (sem conteúdo bruto, ver padrões); M tokens de entrada/saída, custo estimado, latência até o primeiro token, duração do turno, chamadas de ferramenta (sucesso/falha/negadas), taxa de confirmação (aceitas/recusadas/expiradas), recusas de guardrail; T trace do turno com spans por chamada ao LLM e por ferramenta; correlação com serviços | Powertools Logger/Metrics (EMF) + Lambda Active Tracing/OTel; métricas do Bedrock (`AWS/Bedrock`) como fonte de verdade de tokens |
| Serviços CQRS em Lambda (commands e queries) | L por invocação (request id, trace id, comando/query, resultado, `familyId` pseudonimizado); M erros, throttles, duração (p50/p95/p99), cold starts, concorrência, idade do evento; M de negócio (commands por tipo, rejeições de validação/autorização); T X-Ray/OTel | Métricas nativas `AWS/Lambda` + Powertools Metrics (EMF) + Logs + Active Tracing |
| API Gateway (HTTP API) | M 4xx/5xx, latência, contagem por rota; L de acesso (JSON) | `AWS/ApiGateway`; access logs em JSON com `traceId` |
| EventBridge / SQS | M `FailedInvocations`, `ThrottledRules`, DLQ depth, `ApproximateAgeOfOldestMessage`, mensagens recebidas vs. deletadas; T propagação de trace em atributos da mensagem/evento | `AWS/Events`, `AWS/SQS`; alarmes de DLQ > 0 |
| DynamoDB | M `ThrottledRequests`, `SystemErrors`, `UserErrors`, latência, consumo (on-demand), tamanho; PITR habilitado | `AWS/DynamoDB` |
| Cognito | L eventos de autenticação (falhas de login, bloqueios) via CloudTrail e logs das Lambdas de trigger (pre-token generation); M falhas de trigger | Métricas nativas limitadas; CloudTrail (conta `mfp-security`); logs das Lambdas de trigger |
| CloudFront (+ S3, WAF) | M requisições, taxa de 4xx/5xx, `OriginLatency` (métricas adicionais opcionais); L de acesso padrão no S3 de logs com retenção curta (opcional); WAF: contagem de bloqueios | `AWS/CloudFront` (us-east-1), `AWS/WAFV2`; CloudWatch Synthetics para `/`, `/app`, `/api/health`, `/agent/health` |
| Custo | M orçamento por conta (`dev` US$ 20, `prod` US$ 50) e por tag de componente; custo LLM por família ativa (agregado) contra meta/teto | AWS Budgets + Cost Explorer + Cost Anomaly Detection + dashboard "Custos" ([`alertas-e-slos.md` §4](alertas-e-slos.md#4-dashboard-de-custos-proposta-pq-038)) |

## 3. Matriz comparativa por categoria

Preços: tabela pública consultada em 2026-12-07 (fontes na seção 6); estimativas para o cenário de referência. "Nativo AWS" = serviço AWS gerenciado integrado por padrão. Esforço: B (baixo), M (médio), A (alto). Lock-in: B/M/A.

### 3.1 Logging

| Ferramenta | Custo em baixo volume | Nativo AWS | Esforço | Lock-in | Nota |
|---|---|---|---|---|---|
| **CloudWatch Logs** (+ Logs Insights) | Ingestão US$ 0,50/GB, armazenamento ~US$ 0,03/GB-mês, 5 GB/mês gratuitos (ingestão, armazenamento e consultas); classe Infrequent Access US$ 0,25/GB. Cenário: ~US$ 0-3/mês | Sim (Lambda, API Gateway, etc. enviam sozinhos) | B | B (JSON puro, exportável) | Padrão recomendado; **definir retenção** (default é "nunca expira") |
| **Powertools for AWS Lambda — Logger** | Gratuito (biblioteca); custo é o do CloudWatch | Sim (projeto AWS Labs/oficial) | B | B | Gera JSON estruturado com `xray_trace_id`, cold start, correlation id |
| Grafana Cloud (Loki) free | 50 GB logs/mês, retenção 14 dias, 3 usuários, gratuito | Não | M (precisa de forwarder) | M | Retenção curta; dados saem da conta AWS |
| Datadog Logs | Pago por GB ingerido + retenção; sem plano gratuito permanente (verificar) | Não | M | A | Referência de mercado; custo desproporcional |
| Sentry Logs | Incluídos 5 GB no plano Team (US$ 26-29/mês) | Não | M | M | Não é o foco; só se Sentry for adotado |

### 3.2 Tracing distribuído

| Ferramenta | Custo em baixo volume | Nativo AWS | Esforço | Lock-in | Nota |
|---|---|---|---|---|---|
| **AWS X-Ray** (Lambda Active Tracing, API Gateway, SQS/EventBridge) | ~US$ 5 por milhão de traces gravados e ~US$ 0,50 por milhão consultados; free tier mensal (100 mil gravados / 1 milhão recuperados — verificar na página de preços); cenário: ~US$ 0-2/mês. Os **SDKs e daemon do X-Ray estão em modo de manutenção** (desde 2026-02-25, fim de atualizações em 2027-02-25); o serviço X-Ray em si continua e recebe traces OTel | Sim | B (ativar por IaC) | M (backend AWS; formato de header `X-Amzn-Trace-Id` mas W3C suportado via OTel) | Bom ponto de partida sem código; usar instrumentação OTel, não o SDK X-Ray |
| **ADOT / OpenTelemetry** (layer Lambda gerenciada, collector) | Sem custo próprio; paga-se o destino (X-Ray, CloudWatch). Overhead de cold start e memória maior | Sim (distribuição AWS) | M | B (padrão aberto, troca de backend sem reescrever) | Caminho recomendado pela AWS para substituir o SDK X-Ray |
| **Powertools Tracer** | Gratuito; hoje apoia-se no SDK X-Ray (RFC de suporte nativo a OTel em andamento) | Sim | B | M | Aceitável na fase inicial; planejar migração para OTel |
| **CloudWatch Application Signals** (APM: mapa de serviços, SLOs) | 3 meses gratuitos (até 100 GB ou 100 milhões de sinais); depois ~US$ 1,50/milhão de sinais (primeiros 100 mi) ou, com Transaction Search, ~US$ 0,35/GB de spans (1% indexado incluso). Cenário: US$ 1-10/mês | Sim | M | M | Adiar até haver necessidade de SLOs formais; reavaliar custo |
| **CloudWatch Transaction Search** (spans como logs) | US$ 0,35/GB de ingestão; 1% dos spans indexado sem custo adicional | Sim | B | M | Alternativa de custo previsível a X-Ray para consulta de spans |
| Grafana Cloud (Tempo) free | 50 GB traces, 14 dias | Não | M | B (OTLP) | Plano B se sair do CloudWatch |
| Honeycomb | Plano gratuito existe (volume limitado de eventos/mês; **verificar valores atuais**) | Não | M | B (OTLP) | Referência para depuração de agentes; consulta de alta cardinalidade |
| Datadog APM | Por host/invocação; sem custo zero sem uso (verificar) | Não | M | A | Referência; descartado por custo |

### 3.3 Métricas, dashboards e alertas

| Ferramenta | Custo em baixo volume | Nativo AWS | Esforço | Lock-in | Nota |
|---|---|---|---|---|---|
| **CloudWatch Metrics** (nativas AWS + EMF custom) | Métricas AWS dos serviços: sem custo. Custom: US$ 0,30/métrica-mês (10 gratuitas); EMF cobra ingestão de log + a métrica. Cenário: ~30-60 métricas custom ≈ US$ 10-18/mês — **controlar dimensões** | Sim | B | M | Padrão; EMF evita chamadas `PutMetricData` |
| **CloudWatch Alarms** | US$ 0,10/alarme-mês (10 gratuitos); composite US$ 0,50 | Sim | B | M | Notificação via SNS (e-mail/Slack via AWS Chatbot) |
| **CloudWatch Dashboards** | 3 dashboards gratuitos (até 50 métricas cada); depois ~US$ 3/dashboard-mês | Sim | B | M | 1 dashboard por ambiente/domínio |
| **Powertools Metrics** | Gratuito (gera EMF) | Sim | B | B | Cold start e dimensões padrão (`service`, `env`) |
| **CloudWatch Synthetics** | 100 execuções/mês gratuitas; depois ~US$ 0,0012/execução (verificar); canary a cada 5 min ≈ 8.640 execuções/mês ≈ US$ 10/mês por canary | Sim | M | M | Poucos canaries (landing, `/app`, `/api` health, `/agent` health) em prod; **frequência 5-15 min** |
| **Amazon Managed Grafana** | US$ 9/editor e US$ 5/viewer **por mês e por workspace** (mínimo 1 editor, mesmo sem uso); 90 dias de teste | Sim | M | B (Grafana) | Custo fixo > 0 sem uso: não recomendado no início |
| **Amazon Managed Service for Prometheus** | ~US$ 0,90/10 milhões de amostras + armazenamento (fontes secundárias divergem; verificar) | Sim | A (coleta) | B | Não há workload em Kubernetes; descartar agora |
| Grafana Cloud free | 10 mil séries, 50 GB logs/traces, 14 dias, 3 usuários; Pro a partir de US$ 19/mês | Não | M | B | Boa alternativa de dashboards fora do AWS se o CloudWatch limitar |
| Datadog | Sem custo zero sem uso; dezenas de US$/host/mês | Não (integração via CloudWatch) | M | A | Referência; descartado por custo |

### 3.4 Monitoramento de frontend web

| Ferramenta | Custo em baixo volume | Nativo AWS | Esforço | Lock-in | Nota |
|---|---|---|---|---|---|
| **CloudWatch RUM** | US$ 1 por 100 mil eventos; teste de 1 milhão de eventos (única vez). Cenário: 20 mil sessões × ~15 eventos ≈ 300 mil eventos ≈ US$ 3/mês com 100% de amostragem | Sim (app monitor por IaC, Cognito Identity Pool/credencial anônima) | B-M | M | Erros JS, Web Vitals, jornadas, integração com X-Ray para correlacionar com backend; SPA estática serve bem |
| **CloudWatch Synthetics** | ver 3.3 | Sim | M | M | Disponibilidade e jornada de login simplificada (sem Google real) |
| **Google Analytics 4** (produto/funil) | GA4 padrão: gratuito (GA4 360 é pago, não necessário) | Não (Google) | B | M | Aquisição, funil e uso de funcionalidades; **não** mede desempenho técnico (papel do RUM). Consent Mode v2, sem dados pessoais/de saúde, sem User-ID, fora de sessões de dependentes ([ADR-0012](../02-decisoes-adr/0012-monitoramento-mobile-e-web.md#evolução-decidida-2026-12-07)) |
| Sentry (web/mobile) | Developer: gratuito, 1 usuário, 5 mil erros/mês, sem alertas de terceiros; Team: ~US$ 26-29/mês | Não | B | M | Melhor DX para erros e source maps; opcional se RUM for insuficiente |
| Datadog RUM / Honeycomb | Pagos (verificar) | Não | M | A | Referência |

### 3.5 Monitoramento mobile

| Ferramenta | Custo em baixo volume | Nativo AWS | Esforço | Lock-in | Nota |
|---|---|---|---|---|---|
| **Firebase Crashlytics** | Sem custo (Spark e Blaze) | Não (Google) | B | M | Crash, ANR, não-fatais, chaves/logs customizados (limite de 64 kB), dSYM/ProGuard mapping no CI |
| **Firebase Performance Monitoring** | Sem custo | Não | B | M | Startup, telas, HTTP automático |
| **Firebase Analytics** | Sem custo | Não | B | M | Eventos de produto; **privacidade/LGPD**: sem dados de saúde, sem ID de publicidade, consentimento |
| **Firebase Remote Config** | Sem custo até 100 mil fetches/dia no Spark (novo modelo desde 2026-09-01; no Blaze, US$ 0,06 por 10 mil fetches acima disso) | Não | B | M | Flags/config de mobile; Rollouts e A/B sem custo adicional |
| Sentry Mobile | ver acima | Não | B | M | Alternativa se Crashlytics for insuficiente |
| CloudWatch RUM | Não há SDK nativo Android/iOS | — | — | — | Não aplicável |

### 3.6 Feature toggles

| Ferramenta | Custo em baixo volume | Nativo AWS | Esforço | Lock-in | Nota |
|---|---|---|---|---|---|
| **AWS AppConfig (feature flags)** | US$ 0,0000002 por requisição + **US$ 0,0008 por configuração recebida**; sem free tier declarado. Com a extensão Lambda (cache local) e poucos ambientes, o custo é desprezível; **não** chamar do cliente (2.000 alvos × 3 atualizações/dia = ~US$ 153/mês no exemplo da AWS) | Sim | B-M | B (com OpenFeature) | Deploy gradual, validadores, rollback automático por alarme CloudWatch; flags multi-variante |
| **Firebase Remote Config** | Sem custo até 100 mil fetches/dia | Não | B | M | Natural para mobile; segmentação por versão/país |
| **OpenFeature** (padrão aberto, CNCF) | Gratuito (SDK) | Neutro | M | B | API de avaliação padrão; existem providers para AppConfig (backend), Firebase Remote Config e outros — **validar maturidade dos providers por plataforma (Kotlin/Swift/JS/Node/Python) antes de adotar** |
| Unleash | Open source auto-hospedado (exige servidor); Cloud pago ~US$ 75/seat/mês | Não | A | B | Descartado: servidor ou custo por seat |
| LaunchDarkly | Plano Developer gratuito com limites; Foundation a partir de ~US$ 12/conexão de serviço + US$ 10/1K MAU de cliente | Não | B | M | Referência de mercado; custo cresce com MAU |
| Datadog Feature Flags | 1 milhão de requisições de configuração/mês gratuitas (anúncio de abril/2026; verificar) | Não | M | A | Só com Datadog |
| Variáveis de ambiente/SSM Parameter Store | Padrão: US$ 0 | Sim | B | B | Flags estáticas (por deploy), não dinâmicas |

## 4. Recomendação

### 4.1 Por categoria

| Categoria | Recomendação inicial | Evolução / gatilho |
|---|---|---|
| Logging | **CloudWatch Logs** com JSON estruturado via **pino** (logger nativo do Fastify, com os campos obrigatórios; [ADR-0033](../02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md) — antes: Powertools Logger); retenção curta por log group (ver padrões) | Logs Insights suficiente; se exceder 50-100 GB/mês, reavaliar Infrequent Access/filtros |
| Tracing | **Lambda Active Tracing + API Gateway tracing** (X-Ray como backend), instrumentação **OpenTelemetry** (ADOT layer) ou Powertools Tracer enquanto o suporte OTel nativo não amadurece; W3C `traceparent` como contrato entre componentes | Application Signals/Transaction Search quando SLOs automáticos forem necessários; Grafana Cloud/Honeycomb por OTLP se a depuração do agente exigir |
| Métricas/alertas/dashboards | **CloudWatch** (Metrics nativas + EMF via Powertools Metrics, Alarms, Dashboards) + SNS + AWS Chatbot/e-mail; **AWS Budgets** (`dev` US$ 20, `prod` US$ 50), **Cost Explorer**, **Cost Anomaly Detection** e dashboard "Custos" | Managed Grafana só se > 5 pessoas precisarem de dashboards cruzando contas/fontes |
| Disponibilidade sintética | **CloudWatch Synthetics** (poucos canaries, prod apenas, 5-15 min) | Aumentar cobertura por jornada crítica |
| Frontend web (landing, web-app, admin) | **CloudWatch RUM** (técnico: Web Vitals, erros, correlação X-Ray) + **GA4** (produto/marketing/funil, só com consentimento) — decisão do responsável, papéis complementares | Sentry (plano gratuito/Team) se source maps/alertas forem insuficientes |
| Mobile | **Firebase Crashlytics + Performance Monitoring** (+ **Analytics** sob consentimento) | Sentry só se faltar contexto de crash |
| Feature toggles | **AWS AppConfig** (backend e web via endpoint do backend) + **Firebase Remote Config** (somente flags exclusivas de mobile); **OpenFeature** como API de avaliação nos serviços quando o provider estiver maduro | Ver [`feature-toggles.md`](feature-toggles.md) |

### 4.2 Por plataforma

| Plataforma | Stack inicial |
|---|---|
| Android | Crashlytics, Performance, Analytics (consentimento), Remote Config, interceptor HTTP com `traceparent` |
| iOS | Crashlytics (+ dSYM no CI), Performance, Analytics (consentimento), Remote Config, interceptor `URLSession` com `traceparent` |
| web-app e web-admin-app | CloudWatch RUM + propagação de trace ao backend; GA4 com consentimento (adaptador em `@mfp/web-telemetry`; não carregado em sessão de dependente; admin com eventos mínimos); flags via `/api/flags` |
| landing-page | CloudWatch RUM com amostragem e sem cookies; GA4 só após consentimento (banner); sem flags dinâmicas (ID de medição na configuração de build) |
| api-agente e serviços CQRS (Lambda) | pino (logs, via `@mfp/service-kit`) + Powertools (Metrics, Tracer) + CloudWatch Logs/Metrics/Alarms + X-Ray/OTel + AppConfig |
| Infraestrutura (EventBridge, SQS, DynamoDB, Cognito, CloudFront, WAF) | Métricas nativas + alarmes + CloudTrail (conta `mfp-security`) |

### 4.3 Custo total estimado (cenário de referência)

A estimativa anterior (US$ 25-45/mês em prod) **não cabe** no orçamento de prod de US$ 50/mês (PQ-068), que também precisa pagar os tokens de LLM. Proposta ajustada para a fase de piloto (até o lançamento público):

| Item | Antes | Proposta (piloto) |
|---|---|---|
| CloudWatch Logs (3 GB) | US$ 0-2 (free tier de 5 GB) | US$ 0-2 |
| Métricas custom + alarmes + dashboards (prod) | US$ 10-20 | US$ 3-10 (~20-30 métricas custom; 4º dashboard "Custos" US$ 3) |
| X-Ray (amostragem) | US$ 0-2 | US$ 0-2 |
| RUM (3 apps, amostragem) | US$ 0-5 | US$ 0-3 |
| GA4 (3 frontends) | — | US$ 0 |
| Synthetics | US$ 10-15 (3-4 canaries, 15 min) | US$ 0-4 (1 canário a cada 15 min ou health checks do Route 53) |
| Firebase (Crashlytics, Performance, Analytics, Remote Config) | US$ 0 | US$ 0 |
| AppConfig | < US$ 1 | < US$ 1 |
| **Total aproximado em prod** | **US$ 25-45/mês** | **~US$ 5-20/mês** |

Em dev: < US$ 5 (sem Synthetics, retenção de 14 dias, RNF-CUSTOS-007; widgets de custo no dashboard 1). Os canários por jornada (landing, `/app`, `/api/health`, `/agent/health`) voltam quando o orçamento for revisto para o lançamento público. Encaixe completo com os outros custos fixos em [`escalabilidade-e-custos.md` §4.1](../07-infraestrutura/escalabilidade-e-custos.md#41-custos-fixos-aceitos-e-encaixe-no-orçamento-pq-068-pq-069).

### 4.4 Princípios

1. Instrumentação em **padrões abertos** (JSON, W3C Trace Context, OpenTelemetry, OpenFeature) e backend nativo AWS; trocar de backend não deve exigir reescrever o código dos serviços.
2. Uma conta por ambiente: telemetria **na conta do ambiente** (CloudWatch). A conta `mfp-security` recebe apenas trilhas de auditoria (CloudTrail, Config). Visão agregada entre contas (CloudWatch cross-account observability) é opcional e posterior.
3. Tudo provisionado por IaC (`codigo/infra/`) com retenção, alarmes e dashboards como código; nenhum log group sem retenção.
4. Custo de telemetria é um sinal monitorado (alarme de orçamento por componente).
5. Ferramentas de terceiros (Firebase, GA4) só recebem o que a allowlist permite e, quando são analytics, só depois do consentimento ([ADR-0014](../02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md)).

## 5. Perguntas em aberto

1. ~~**Região primária**~~: respondida (PQ-067) — `us-east-1` ([ADR-0002](../02-decisoes-adr/0002-regiao-aws-primaria.md)). Preços desta pasta já são da região primária; CloudFront, métricas de edge, métricas de billing e a telemetria regional ficam todos em `us-east-1`.
2. **Consentimento e Analytics:** o responsável aceita Firebase Analytics em apps com dados de saúde (mesmo sem enviar esses dados), ou prefere apenas Crashlytics + Performance? Impacta LGPD (ver [`padroes-obrigatorios.md`](padroes-obrigatorios.md)).
3. **Canal de alerta:** e-mail/SNS, Slack, WhatsApp? Quem é o responsável por plantão?
4. **Retenção** em prod (30 dias proposto) e em `mfp-security` (1 ano): validar com o RNF de privacidade/conformidade.
5. **Provider OpenFeature para AppConfig/Remote Config:** validar maturidade antes da adoção (ADR-0013); aceitar uma fina camada própria (`FlagClient`) como alternativa.
6. **GA4 no `web-admin-app`** (uso interno, poucos administradores): proposta = manter, por decisão do responsável, com eventos mínimos e fluxo separado; confirmar se vale o banner de consentimento no backoffice.
7. **Dependência do Firebase** (conta Google/Firebase por ambiente: `dev` e `prod` em projetos separados; faturamento Blaze só se passar dos limites): confirmar quem administra o projeto Firebase.

## 6. Fontes (consultadas em 2026-12-07)

- [CloudWatch pricing](https://aws.amazon.com/cloudwatch/pricing/) (logs, métricas, alarmes, RUM, Application Signals, free tier). Preços de dashboards, Logs Insights por GB e Synthetics por execução não constavam do trecho lido; valores citados são os de tabela conhecidos e devem ser confirmados no AWS Pricing Calculator.
- [AWS AppConfig pricing](https://aws.amazon.com/systems-manager/pricing/)
- [X-Ray: migração de SDKs para OpenTelemetry](https://docs.aws.amazon.com/xray/latest/devguide/xray-sdk-migration.html) e [blog AWS](https://aws.amazon.com/blogs/mt/aws-x-ray-sdks-daemon-migration-to-opentelemetry/); [issue do Powertools](https://github.com/aws-powertools/powertools-lambda-python/issues/7382)
- [Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) e [Remote Config pricing](https://firebase.google.com/docs/remote-config/pricing)
- [Amazon Managed Grafana pricing](https://aws.amazon.com/grafana/pricing/); [AMP pricing](https://aws.amazon.com/prometheus/pricing/) (valores de fontes secundárias divergem)
- [Google Analytics 4: Consent Mode](https://developers.google.com/tag-platform/security/guides/consent), [retenção de dados](https://support.google.com/analytics/answer/7667196) e [GA4 360](https://support.google.com/analytics/answer/11202874) (GA4 padrão sem custo)
- [Sentry pricing](https://sentry.io/pricing/); [Grafana Cloud pricing](https://grafana.com/pricing/); [LaunchDarkly pricing](https://launchdarkly.com/pricing/)
- Datadog e Honeycomb: valores não confirmados nesta consulta; tratados como referência qualitativa.
