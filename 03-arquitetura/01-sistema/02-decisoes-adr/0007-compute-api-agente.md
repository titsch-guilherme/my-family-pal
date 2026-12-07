---
id: ADR-0007
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (itens 4.1.2, 4.2 e 5), 02-requisitos-nao-funcionais/02-por-componente/api-agente, 02-requisitos-nao-funcionais/01-sistema/custos, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente, web-app, app-android, app-ios, codigo/infra]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0007 — Compute do `api-agente`: Bedrock AgentCore Runtime, com Lambda streaming como plano B

## Contexto
O assistente conversa com respostas parciais (streaming), executa ferramentas CQRS **com as capacidades do usuário do chat** (token do Cognito repassado), deve ser isolado dos microsserviços (invariante 4) e custar ~zero sem uso. Futuramente pode haver voz/tempo real. Comparação completa em [`analise-compute-microsservicos.md`](../07-infraestrutura/analise-compute-microsservicos.md#5-matriz--api-agente).

## Decisão
1. **Alvo: Amazon Bedrock AgentCore Runtime**, uma sessão (microVM isolada) por conversa, autorizador JWT de entrada ligado ao User Pool do Cognito, exposto em `D/agent/*` pelo CloudFront.
2. A adoção é **condicionada a uma PoC** com critérios de saída (integração com o CloudFront por path, repasse do token do usuário, latência de início de sessão, streaming nos três clientes, custo por turno, provisionamento por IaC).
3. **Plano B**: AWS Lambda com response streaming atrás de **API Gateway REST API** (modo `STREAM`, até 15 min por requisição) em `D/agent/*`.
4. O código do agente é um **servidor HTTP em container** com o contrato do AgentCore (`/invocations`, `/ping`, porta 8080), executável também em Lambda via Lambda Web Adapter; a troca entre alvo e plano B não exige reescrita.
5. Concorrência e cotas por usuário limitam custo de LLM; a autorização final é sempre do serviço CQRS de destino.

## Alternativas consideradas
| Opção | Nota (0-5) | Motivo |
|---|---|---|
| **AgentCore Runtime** | **4,35** | Escolhida (isolamento por sessão, WebSocket, sessões de até 8 h, custo zero ocioso; disponível na região primária `us-east-1`, ADR-0002) |
| Lambda + streaming via API Gateway REST | 4,16 | Plano B: madura e simples, mas sem WebSocket e com isolamento por ambiente de execução reutilizado |
| Lambda + Function URL | 4,00 | OAC exige `x-amz-content-sha256` do cliente em `POST`; sem throttling gerenciado |
| ECS Fargate | 3,76 | Custo fixo; processo compartilhado entre usuários |
| Lambda Web Functions | 3,68 | Sem WebSocket, multi-concorrência no mesmo processo (a avaliação original também citava a ausência em `sa-east-1`; com `us-east-1`, confirmar a disponibilidade lá) |

## Consequências
- Mais fácil: isolamento forte entre conversas; caminho aberto para voz (WebSocket); observabilidade de agente integrada (OTel).
- Mais difícil: dependência de serviço específico da AWS e recente (GA out/2025); integração com CloudFront por path precisa ser provada; suporte em CDK via L1/alpha.
- Custo de compute por turno estimado em < US$ 0,001, uma ordem de grandeza abaixo dos tokens do LLM.
- A margem sobre o plano B é pequena (~0,2); se a PoC falhar, adotar o plano B e reavaliar em 6 meses.
- A decisão de framework do agente, ferramentas e confirmação de ações sensíveis é do agente arquitetura ([`02-por-componente/api-agente`](../../02-por-componente/api-agente/)).
