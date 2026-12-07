---
id: RNF-ESCAL
status: aprovado
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# escalabilidade

## Descrição

O sistema prioriza escalabilidade horizontal com serviços gerenciados que escalam a zero (decisão 4 da iteração 4). Componentes são stateless; o estado fica em dados gerenciados. O volume inicial é baixo, mas o crescimento não deve exigir redesenho.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-ESCAL-001 | Serviços de backend são stateless e escalam horizontalmente | Estado local persistente | 0 estado de sessão/dados em memória ou disco local entre requisições | Revisão de arquitetura; teste de réplicas múltiplas | servicos-cqrs, api-agente | proposto |
| RNF-ESCAL-002 | Capacidade escala a zero sem uso | Instâncias/capacidade ociosa | Compute e dados em modo sob demanda; 0 instâncias sem tráfego | Inspeção da IaC; ver RNF-CUSTOS-001 | todos | proposto |
| RNF-ESCAL-003 | Crescimento de carga sem intervenção manual | Fator de carga suportado | Suportar 100x a carga inicial (ex.: de 100 para 10.000 famílias) por configuração, não por redesenho | Teste de carga em `dev` com 10x e análise de limites de conta | servicos-cqrs, api-agente | proposto |
| RNF-ESCAL-004 | Limites de serviço (quotas, concorrência) conhecidos e monitorados | % de uso da quota | Alerta em 70% das quotas críticas (concorrência Lambda, throughput de tabelas, TPM do LLM) | Alarmes de quota | infra | proposto |
| RNF-ESCAL-005 | Proteção contra picos e abuso (throttling) | Limites por usuário/IP | Rate limit por usuário e global na borda (WAF + API Gateway); 429 com `Retry-After` | Teste de carga | servicos-cqrs, api-agente | proposto |
| RNF-ESCAL-006 | Leitura escala independentemente da escrita (CQRS) | Escalonamento independente | Lado query e lado command com configuração de escala separada | Revisão de arquitetura | servicos-cqrs | proposto |
| RNF-ESCAL-007 | Novo ambiente é criado sem alterar código | Passos | Ambiente = parâmetro (ver RNF-MANUT-002) | Criação de ambiente de teste | infra | proposto |

## Cenários de qualidade

### Cenário 1: pico de convites
- Fonte: lançamento atrai muitas famílias novas.
- Resposta: backend escala sem erro; limites de quota alertados antes de serem atingidos.
- Medida: RNF-ESCAL-003/004.

## Estratégia de verificação

Testes de carga progressivos em `dev`, revisão de quotas, métricas de concorrência, revisão de arquitetura por ADR.

## Componentes afetados

Backend e agente (stateless, throttling); frontends estáticos escalam via CDN.

## Perguntas em aberto

- Qual o volume-alvo em 12 e 24 meses (famílias, usuários ativos)?
- Lambda vs Fargate é decidido pela análise de compute (item 5); metas valem para ambos.
