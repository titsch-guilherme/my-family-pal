---
id: ADR-0073
status: aprovado
deriva_de: [98-prompt/2026-12-14-021-reduzir-alarmes-do-cloudwatch.md, ADR-0011, 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/observabilidade, 03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/alertas-e-slos.md]
afeta: [codigo/infra, servicos-cqrs]
atualizado: 2026-12-14
aprovado_em: 2026-12-14   # aprovado pelo responsável na thread ("aprovado", 21:02 UTC)
---

# ADR-0073 — Alarmes agregados por conta no lugar de alarmes por recurso

Revê a linha "cada componente entrega seus alarmes mínimos" do [ADR-0011](0011-metricas-alertas-e-dashboards.md) e as condições "por função", "por fila", "por regra" e "por tabela" de [`alertas-e-slos.md` §2](../08-observabilidade-e-feature-toggles/alertas-e-slos.md).

## Contexto

Em 2026-12-14 a AWS avisou que o free tier de alarmes do CloudWatch (10 alarmes por mês, somados na organização) estava em 9,14 depois de um dia e meio. O PR 64 criou alarmes por recurso: erros e throttles de cada Lambda, cada DLQ, idade de cada fila, cada regra do EventBridge e throttling e erros de sistema de cada tabela do DynamoDB.

O CloudWatch cobra **US$ 0,10 por métrica de alarme por mês**, e um alarme com expressão conta cada métrica que usa. Um alarme de banda de anomalia conta 3. Cada alarme do DynamoDB somava 9 operações, ou seja, 9 métricas por alarme. Retrato lido nas contas em 2026-12-14 (só leitura, perfis SSO):

| Conta | Alarmes | Métricas de alarme | Maior grupo |
|---|---|---|---|
| `mfp-dev` | 87 | 226 | DynamoDB: 14 alarmes, 126 métricas |
| `mfp-prod` | 86 | 225 | idem |
| `mfp-shared`, `mfp-security` | 0 | 0 | |
| `mfp-management` | não lido (o perfil Billing não tem `cloudwatch:DescribeAlarms`) | | |

Com 451 métricas de alarme, menos as 10 gratuitas, o custo seria de **cerca de US$ 44 por mês** (uns US$ 22 por conta). Só os alarmes de `dev` passariam do orçamento de US$ 20 (RNF-CUSTOS-009) e do teto de custo ocioso de US$ 10 (RNF-CUSTOS-001). Cada serviço novo somaria uns 30 alarmes.

## Decisão

1. **Os sinais de Lambda e EventBridge viram um alarme por conta.** São três alarmes nas métricas sem dimensão que o CloudWatch agrega para a conta e a região: `AWS/Lambda Errors > 0`, `AWS/Lambda Throttles > 0` e `AWS/Events FailedInvocations > 0`, todos em 5 minutos. Ficam em `mfp-<env>-observability`. Cada um custa 1 métrica.
   - O erro passa de "mais de 2% das invocações por função" para "qualquer erro não tratado na conta" em `prod`. Em `dev` o limiar é de mais de 2 erros em 5 minutos (`observability.lambdaErrorsThreshold`), para que uma jornada E2E ou um deploy que derruba uma função não gere e-mail a cada vez, sem custo de métrica a mais. Um serviço responde os erros de domínio sem lançar exceção, então um erro de Lambda é bug ou dependência fora. Isso cobre os gatilhos do Cognito, a limpeza diária de contas de teste e o token handler, que tinham alarme próprio.
   - Qual função falhou aparece no dashboard "Visão geral" (erros por função), que já existia.
2. **Saem os alarmes do DynamoDB e da idade das filas.** Com as tabelas on-demand, throttling e erro de sistema que passam dos retries do SDK viram erro de Lambda (alarme do item 1) ou 5xx da API (que continua com seu alarme). Uma fila de projeção atrasada vem de um consumidor que falha (erro de Lambda) ou que é estrangulado (throttle). O dashboard "Mensageria e dados" continua mostrando throttling, erros de sistema, idade das filas e lag de projeção.
3. **As DLQs têm alarme só em `prod`**, um por fila, como antes. Uma mensagem parada numa DLQ é um evento perdido até alguém reprocessar, e o alarme de erro do item 1 volta a OK sem lembrar dela. Em `dev`, onde o gasto pesa mais, fica o alarme de erro e o dashboard. A configuração é `observability.dlqAlarms` em `codigo/infra/envs`, e `validate` recusa `prod` sem ela.
4. **O alarme de volume de logs passa a ter teto fixo.** Dispara quando `IncomingBytes` passa de 100 MB numa hora (`observability.logVolumeAlarmMbPerHour`), umas 10 vezes o pico de dezembro em `dev`. O alarme de banda de anomalia que ele substitui custava 3 métricas e estava em ALARM em `dev` com tráfego normal.
5. **Os alarmes da API não mudam:** 5xx acima de 5% (2 métricas) e latência p95 acima de 1 s (1 métrica).
6. **Regra para alarmes novos.** Um componente só cria alarme próprio para o que os alarmes da conta não veem, como a API, uma DLQ em `prod` ou uma métrica EMF de negócio. Antes, conta quantas métricas o alarme soma. Não se faz alarme com expressão sobre várias operações ou recursos, nem banda de anomalia, sem dizer no PR quanto ele custa por mês.

Resultado esperado:

| Conta | Alarmes | Métricas de alarme |
|---|---|---|
| `mfp-dev` | 6 | 7 |
| `mfp-prod` | 16 | 17 |

São 24 métricas. Menos as 10 gratuitas, ficam 14, ou **cerca de US$ 1,40 por mês**, contra uns US$ 44.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Alarme composto sobre os alarmes por recurso | Custa US$ 0,50 por mês e os alarmes de baixo continuam cobrados. Fica mais caro. |
| Um alarme com expressão que soma todas as DLQs ou tabelas | O CloudWatch cobra cada métrica da expressão, então o custo é o mesmo. |
| Alarme do Metrics Insights (`SELECT … FROM SCHEMA(…)`) | É cobrado por métrica analisada pela consulta, então o custo também é o mesmo. |
| Manter tudo em `prod` e cortar só em `dev` | `prod` sozinho custaria uns US$ 22 por mês, quase metade do orçamento de US$ 50, sem tráfego real. |
| Desligar todos os alarmes de `dev` | O e-mail de `dev` é como os bugs de deploy aparecem antes de `prod`, e 7 métricas cabem no free tier. |

## Consequências

- O e-mail diz que algo falhou na conta, mas não diz qual recurso. O runbook manda abrir o dashboard do ambiente.
- Recursos que não são do produto contam nos alarmes da conta. Exemplos são as funções de custom resource do CDK e o `BucketDeployment`. Uma falha num deploy pode gerar um e-mail em `dev`.
- Em `dev`, um erro isolado não gera e-mail (limiar de 2). Se ainda houver ruído, o ajuste é o limiar, não voltar ao alarme por função.
- Uma projeção atrasada sem erro nem throttle (consumidor só lento, RNF-CQRS-CONS-001) não alarma mais: aparece só no dashboard.
- Cada serviço novo soma 2 alarmes de DLQ em `prod` (US$ 0,20 por mês) e nenhum em `dev`.
- Os testes de `codigo/infra` cobram que a pilha de observabilidade tenha só alarmes simples, sem expressão, e que os serviços não criem alarmes de Lambda.

## Status

`aprovado` pelo responsável em 2026-12-14, com o ok para o merge e o deploy em `dev` e `prod` (`DEC-510`).
