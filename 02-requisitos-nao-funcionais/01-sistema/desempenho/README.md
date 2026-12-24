---
id: RNF-DESEMP
status: aprovado
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# desempenho

## Descrição

Tempos de resposta percebidos pelo usuário em apps, web, API e assistente. Metas propostas para baixo volume, medidas em percentis (p50/p95) e do ponto de vista do cliente quando possível. Componentes podem restringir (ex.: cold start do Android em [`app-android`](../../02-por-componente/app-android/README.md); Core Web Vitals em web). Com scale-to-zero, a latência de partida a frio é parte da meta.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-DESEMP-001 | Queries (leitura) simples respondem rápido | Latência p95 no borda (CloudFront/API) | <= 300 ms p95; <= 800 ms p99 (inclui cold start amortizado) | Teste de carga e métricas de API | servicos-cqrs | proposto |
| RNF-DESEMP-002 | Commands (escrita) confirmam rápido | Latência p95 de aceite do command | <= 500 ms p95 (aceite; processamento assíncrono não conta) | Idem | servicos-cqrs | proposto |
| RNF-DESEMP-003 | Cold start de função serverless limitado | Duração do init p95 | <= 1,5 s p95 em caminhos de usuário | Métrica de init duration; teste sintético | servicos-cqrs, api-agente | proposto |
| RNF-DESEMP-004 | Primeiro token do assistente | Tempo até o primeiro token (streaming) | <= 2,5 s p95; resposta completa de turno simples <= 12 s p95 | Teste sintético; métrica própria | api-agente | proposto |
| RNF-DESEMP-005 | Apps nativos iniciam rápido | Cold start até conteúdo interativo | <= 2,0 s p90 em dispositivo de referência (restringido em app-android/app-ios) | Local: Macrobenchmark (Android) e XCTest metrics (iOS) em dispositivo/emulador/simulador, evidência no PR ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)); fora da CI | app-android, app-ios | proposto |
| RNF-DESEMP-006 | Frontends web carregam rápido | Core Web Vitals p75 de campo | LCP <= 2,5 s; INP <= 200 ms; CLS <= 0,1 | RUM + Lighthouse CI (não depende de emulador) | web-app, web-admin-app, landing-page | proposto |
| RNF-DESEMP-007 | Interações de UI sem travamento | Frames perdidos | >= 95% dos frames dentro de 16,7 ms (60 Hz) nas telas principais | Local: profiling e testes de jank em emulador/simulador/dispositivo, evidência no PR ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)); fora da CI | app-android, app-ios | proposto |
| RNF-DESEMP-008 | Planejamento semanal de cardápio concluído em tempo útil | Tempo total (job assíncrono) | <= 20 s p95 para família de até 6 membros e catálogo de 200 receitas; progresso visível | Teste de carga do serviço | servicos-cqrs | proposto |
| RNF-DESEMP-009 | Busca por código de barras | Latência p95 (cache + fonte externa) | <= 1,5 s p95 | Teste sintético | servicos-cqrs | proposto |
| RNF-DESEMP-010 | Quadro de tarefas e calendário rápidos de abrir | Latência p95 no servidor de `QRY-GetTaskBoard` (7 dias) e `QRY-ListCalendarEntries` (6 semanas), família com 8 membros, 100 séries e 2.000 eventos | <= 400 ms p95 | Teste de carga em dev com dados gerados | servicos-cqrs | aprovado |
| RNF-DESEMP-011 | Marcação reflete na hora e chega aos outros aparelhos | Tempo do toque à aparência de feita no mesmo aparelho; tempo até outro aparelho com a tela aberta | <= 100 ms no mesmo aparelho; <= 60 s nos outros | Teste de interface; teste com dois clientes em dev | apps, web, servicos-cqrs | aprovado |

## Cenários de qualidade

### Cenário 1: primeira ação do dia (partida a frio)
- Fonte: usuário abre o app de manhã, sem tráfego há horas.
- Resposta: tela principal com dados em menos que a meta, mesmo com cold start.
- Medida: RNF-DESEMP-001/003/005.

### Cenário 2: pergunta ao assistente
- Fonte: usuário pergunta "o que temos para o jantar?".
- Resposta: primeiro token em <= 2,5 s, com indicador de digitação antes disso.
- Medida: RNF-DESEMP-004.

## Estratégia de verificação

Teste de carga leve no CI noturno em `dev`, testes sintéticos (CloudWatch Synthetics) em `prod`, RUM nos frontends, benchmarks nativos. Orçamento de latência por hop documentado em `03-arquitetura/`.

## Componentes afetados

Todos; metas de backend em [`servicos-cqrs`](../../02-por-componente/servicos-cqrs/README.md) e [`api-agente`](../../02-por-componente/api-agente/README.md).

## Perguntas em aberto

- Dispositivos de referência (Android e iPhone/iPad) para benchmarks?
- Aceitar provisioned concurrency em caminhos críticos (custo vs latência)? Conflita com RNF-CUSTOS-001.
- Região primária `us-east-1` (PQ-067): o RTT é favorável aos EUA (mercado primário) e maior para usuários no Brasil (secundário); revisitar se o mercado brasileiro crescer.
