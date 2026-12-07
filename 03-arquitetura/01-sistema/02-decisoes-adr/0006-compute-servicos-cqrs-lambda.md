---
id: ADR-0006
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (itens 4.2 e 5), 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/escalabilidade, 02-requisitos-nao-funcionais/01-sistema/desempenho]
afeta: [servicos-cqrs, codigo/servicos, codigo/infra]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0006 — Compute dos serviços CQRS: AWS Lambda + API Gateway HTTP API

> Complementado por [ADR-0033](0033-microsservicos-fastify-hexagonal.md) (um app Fastify hexagonal por lado, entrada Lambda via `@fastify/aws-lambda`, runtime Node 26).

## Contexto
Os microsserviços CQRS (identidade e família, alimentação, saúde, e futuros) precisam escalar horizontalmente, ser gerenciados e custar ~zero sem uso, mantendo commands e queries separados (invariante 3). A análise completa, com matriz ponderada de 9 opções, está em [`analise-compute-microsservicos.md`](../07-infraestrutura/analise-compute-microsservicos.md).

## Decisão
1. **AWS Lambda (arm64)** para todo o compute dos serviços CQRS, atrás de **API Gateway HTTP API** (autorizador JWT do Cognito), exposto em `D/api/*` pelo CloudFront.
2. **Por serviço, uma função para o lado command e outra para o lado query**, cada uma com sua role IAM (command escreve na tabela do serviço e publica eventos; query só lê projeções). Projeções e consumidores de eventos em funções próprias, alimentadas por EventBridge → SQS (com DLQ).
3. Núcleo de domínio sem dependência de AWS (portas e adaptadores) para permitir mudar o compute de um serviço sem reescrever regras.
4. **Gatilhos de revisão**: serviço com > ~15 req/s em média (~40 M req/mês) ou > ~US$ 70/mês em Lambda + API Gateway por 3 meses; cold start fora do RNF; necessidade de conexões persistentes; Lambda Web Functions disponível na região primária.

## Alternativas consideradas
| Opção | Nota (0-5) | Motivo de não escolher |
|---|---|---|
| Lambda + Function URL | 4,28 | Sem autorizador/throttling gerenciados; OAC exige hash do corpo em `POST` |
| Lambda Web Functions | 3,96 | Lançado em out/2026, IaC imatura; candidato futuro (a avaliação original também citava a ausência em `sa-east-1`; com a região `us-east-1` do ADR-0002, confirmar a disponibilidade lá) |
| ECS Express Mode / Fargate + ALB | 3,64 / 3,57 | Piso de ~US$ 50-70/mês por serviço; exige VPC |
| Fargate Spot | 3,49 | Mesmo piso; interrupções |
| App Runner | 3,26 | Fechado a novos clientes desde 30/04/2026 |
| EKS | 3,09 | US$ 73/mês por cluster + operação de Kubernetes |
| Lightsail containers | 2,74 | Escala manual, integração limitada |
| **Lambda + HTTP API (escolhida)** | **4,51** | - |

## Consequências
- Custo ~US$ 0 sem uso e ~US$ 1,87 por milhão de requisições (us-east-1); centavos no volume de referência.
- Limites a respeitar: 30 s de integração no HTTP API (trabalho longo vira assíncrono), 6 MB de payload síncrono (uploads via URL pré-assinada), cota de concorrência por conta (pedir aumento antes do lançamento).
- Cold start: runtime leve (TypeScript em Node.js 26.14.0, propostos no [ADR-0016](0016-linguagem-e-runtime-do-back-end.md) e no [ADR-0034](0034-monorepo-js-pnpm-node-26.md)); SnapStart só se houver exceção em JVM; medir contra o RNF de desempenho.
- `codigo/servicos/servicos-cqrs/<servico>/{command-side,query-side}` ([ADR-0030](0030-codigo-em-pasta-raiz-codigo.md)) mapeiam 1:1 para as funções.
