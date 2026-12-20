---
id: ATA-2026-12-13-OBSERVABILIDADE
status: aprovado
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0010-logging-e-tracing.md, 03-arquitetura/01-sistema/02-decisoes-adr/0011-metricas-alertas-e-dashboards.md, 03-arquitetura/01-sistema/02-decisoes-adr/0012-observabilidade-mobile-e-web.md, 03-arquitetura/01-sistema/02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md]
afeta: [servicos-cqrs, app-android, app-ios, web-app, landing-page, infra]
atualizado: 2026-12-20
aprovado_em: 2026-12-20   # rodada própria O1–O16 (backlog/revisoes/2026-12-20-observabilidade-o1-o16)
---

# Implementação de logs, tracing e observabilidade: decisões do agente

> **Revisão do responsável (2026-12-20, 19:36 UTC, rodada própria O1–O16):** O1 a O12 e O14 a O16 **aprovados como estão**. **O13 mudou:** fazer o setup do Crashlytics no Android e no iOS, porque já existem projetos Firebase de dev e de prod. Registro em [`../backlog/revisoes/2026-12-20-observabilidade-o1-o16/`](../backlog/revisoes/2026-12-20-observabilidade-o1-o16/resumo.md).

O responsável delegou as escolhas de implementação ("se uma decisão parecer ser a correta, siga com ela e apenas documente", [prompt](../../98-prompt/2026-12-13-003-observabilidade.md)). Cada linha abaixo é uma decisão tomada pelo agente dentro do que os ADRs já fixam, **aguardando confirmação**. Quando confirmadas, ganham número `DEC-` em [`decisoes-de-implementacao.md`](decisoes-de-implementacao.md) (o número não foi reservado agora para não colidir com PRs abertos).

| # | Decisão | Por quê | Onde |
|---|---|---|---|
| O1 | Escritor EMF próprio no `service-kit` em vez do Powertools Metrics | Mesmo formato do ADR-0011, sem dependência nova; permite lista fechada de dimensões (`operation`, `outcome`, `reason`, `projection`, `tool`, `channel`, `model`, `kind`) e troca de valor fora do padrão por `other`, o que cumpre a regra de cardinalidade | `service-kit/src/metrics.ts` |
| O2 | Sem SDK de tracing (nem Powertools Tracer): Lambda Active Tracing + `xray_trace_id` no log + `traceparent` W3C | ADR-0010 proíbe SDK X-Ray em código novo; a HTTP API não envia trace ao X-Ray, então a correlação de ponta a ponta é o `trace_id` W3C | `request-context.ts`, `tracing.ts`, IaC `tracing: ACTIVE` |
| O3 | Consumidor assíncrono mantém o `trace_id` do produtor, abre span novo e registra `link_span_id` | Permite seguir um comando até a projeção com uma busca só | `service-kit/src/worker.ts` |
| O4 | Erro inesperado registra `error_type` e a pilha sem a primeira linha, nunca a mensagem | A mensagem pode trazer dado pessoal (ADR-0014) | `plugins/error-handler.ts` |
| O5 | Pilha `observability` sem dependências e pilha `monitoring` separada | Evita ciclo: a `api` depende dos serviços, que precisam do tópico de alarmes; a `monitoring` lê o id da API por SSM | `codigo/infra/lib` |
| O6 | Alarmes de tabela por operação (9 operações explícitas), sem `SEARCH` | Alarmes do CloudWatch não aceitam expressão `SEARCH`; dashboards usam | `alarms.ts` |
| O7 | Política de proteção de dados dos logs só em prod, com e-mail, telefone (EUA e Brasil), CPF, SSN e chaves privadas | ADR-0014; em dev a política mascararia o que se precisa ver ao depurar dados sintéticos | `observability-stack.ts`, `envs/*.ts` |
| O8 | Amostragem X-Ray: dev 100%, prod 1 req/s + 10% (regra `mfp-<env>-default`, prioridade 9000) | Números do ADR-0014 | `envs/*.ts` |
| O9 | RUM com política baseada em recurso (envio público), sem identity pool do Cognito, sem cookies e sem X-Ray no navegador; prod amostra 50% das sessões, dev 100% | Menos peças e nenhum identificador persistente no navegador; X-Ray no navegador não teria par no back-end (HTTP API) | `observability-stack.ts`, `web-telemetry/src/rum` |
| O10 | RUM carregado sob demanda (chunk separado) e eventos guardados até ele chegar | Não pesar o primeiro carregamento | `createDeferredTelemetry` |
| O11 | Monitores RUM só para `landing-page` e `web-app`; o `web-admin-app` ganha o seu quando for hospedado | Ainda não há hospedagem do backoffice | `RUM_APPS` |
| O12 | Mobile: telemetria passa por `SanitizingTelemetry` (redação na origem) e guarda o último `trace_id` das respostas | ADR-0012 e ADR-0014; vale para qualquer adaptador futuro | Android `core/telemetry`, iOS `MFPTelemetry` |
| O13 | ~~Adaptadores Firebase (Crashlytics, Performance) adiados~~ **Mudada em 2026-12-20: setup do Crashlytics no Android e no iOS (projetos Firebase de dev e prod já existem); Performance segue adiado** | Não há apps registrados nos projetos Firebase (`firebase apps:list` vazio); PQ-088 e PQ-055 seguem abertas | - |
| O14 | Mobile usa um UUID aleatório de instalação como identificador de telemetria, não o pseudônimo HMAC do usuário | O app não tem (nem deve ter) o segredo HMAC | `setInstallationId` |
| O15 | Synthetics, AWS Chatbot, dashboard do assistente e de custos (PQ-038) ficam para depois | Synthetics exige a borda de prod; o do assistente depende da `api-agente`; custos depende da PQ-038 | - |
| O16 | E-mail de alarmes por `MFP_ALARM_EMAIL_<ENV>` no `.env` e no segredo `MFP_DOTENV` | Repositório público; vazio deixa o tópico sem assinatura | `.env.example`, `envs/*.ts` |
