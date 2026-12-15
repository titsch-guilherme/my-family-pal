---
id: ADR-0011
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/01-sistema/observabilidade, 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia]
afeta: [servicos-cqrs, api-agente]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0011 — Métricas, alertas e dashboards

## Contexto
Precisa-se de métricas de plataforma, de negócio e do assistente (tokens/custo, confirmações, falhas de ferramenta), alertas e dashboards, com custo próximo de zero em baixo volume. Detalhes em [`../08-observabilidade-e-feature-toggles/README.md`](../08-observabilidade-e-feature-toggles/README.md) e em [`alertas-e-slos.md`](../08-observabilidade-e-feature-toggles/alertas-e-slos.md).

## Decisão
- **Amazon CloudWatch** como plataforma única: métricas nativas dos serviços AWS, métricas customizadas via **EMF** (Powertools Metrics), **Alarms** com SNS (e-mail e AWS Chatbot), **Dashboards** (3 por ambiente, dentro do free tier) e **Synthetics** para disponibilidade (só prod, 5-15 min).
- **AWS Budgets + Cost Anomaly Detection** por conta e por tag de componente.
- Regras de cardinalidade: dimensões de conjunto pequeno e fixo; nada de ids de usuário/família.
- Managed Grafana/Prometheus **não** adotados agora (custo fixo por usuário sem uso; sem Kubernetes).
- SLOs são sugestão desta arquitetura; as metas formais são do RNF de observabilidade.

## Alternativas consideradas
| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| CloudWatch (escolhida) | Nativo, zero servidor, free tier, alarmes ligados ao deploy gradual | UX de dashboards limitada; custo por métrica custom | Melhor custo/integração |
| Amazon Managed Grafana (+ AMP) | Dashboards ricos | US$ 9/editor e US$ 5/viewer por mês, mínimo 1 editor mesmo sem uso; coleta Prometheus | Custo fixo > 0 |
| Grafana Cloud free | 10 mil séries, 14 dias, grátis | Fora da AWS, retenção curta | Plano B |
| Datadog | Produto completo | Custo e lock-in | Descartada |

## Consequências
- Custo estimado em prod: US$ 10-20/mês (métricas custom, alarmes) + Synthetics (~US$ 10 por canary a cada 5 min).
- Dashboards/alarmes são IaC; cada componente entrega seus alarmes mínimos. (Revisto pelo [ADR-0073](0073-alarmes-agregados-por-conta.md), aprovado em 2026-12-14: alarmes agregados por conta no lugar de alarmes por recurso, e um componente só cria alarme próprio para o que esses não veem.)
- Reavaliar Managed Grafana se houver dashboards multi-conta/multi-fonte com mais de 5 usuários.

## Evolução decidida (2026-12-07)

Sem mudar a decisão acima, o responsável definiu:

- **Orçamentos AWS Budgets** (PQ-068, RNF-CUSTOS-009): `mfp-dev` US$ 20/mês e `mfp-prod` US$ 50/mês, com alertas em 50%, 80% e 100% do real e 100% do previsto (RNF-CUSTOS-003) para e-mail/SNS. Custos fixos inevitáveis aceitos (PQ-069, RNF-CUSTOS-010), listados em [`escalabilidade-e-custos.md` §4.1](../07-infraestrutura/escalabilidade-e-custos.md#41-custos-fixos-aceitos-e-encaixe-no-orçamento-pq-068-pq-069).
- **Dashboard de custos** (PQ-038, RNF-CUSTOS-011): proposta em duas camadas — CloudWatch dashboard "Custos" + Budgets + Cost Explorer agora; visão "Custos" no `web-admin-app` quando o backoffice existir. Detalhe em [`alertas-e-slos.md` §4](../08-observabilidade-e-feature-toggles/alertas-e-slos.md#4-dashboard-de-custos-proposta-pq-038).
- Custo por família do LLM é acompanhado **sem** `familyId` como dimensão (regra de cardinalidade acima): a contagem por família fica no `api-agente` e as métricas publicam só agregados.
- Com o orçamento de prod em US$ 50, a observabilidade inicial de prod precisa caber em ~US$ 10-15/mês (Synthetics reduzido, poucas métricas custom); ver [`08-observabilidade-e-feature-toggles` §4.3](../08-observabilidade-e-feature-toggles/README.md#43-custo-total-estimado-cenário-de-referência).
