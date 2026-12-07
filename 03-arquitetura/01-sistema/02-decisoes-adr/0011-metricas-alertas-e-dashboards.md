---
id: ADR-0011
status: proposto
deriva_de: [02-requisitos-nao-funcionais/01-sistema/observabilidade, 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia]
afeta: [servicos-cqrs, api-agente]
atualizado: 2026-12-07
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
- Dashboards/alarmes são IaC; cada componente entrega seus alarmes mínimos.
- Reavaliar Managed Grafana se houver dashboards multi-conta/multi-fonte com mais de 5 usuários.
