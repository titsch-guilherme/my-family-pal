---
id: ARQ-COMP-API-AGENTE
status: proposto
deriva_de: [AGENTS.md, 01-requisitos-funcionais/04-assistente-ia, 02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente, ADR-0007, ADR-0016, ADR-0017, ADR-0024]
afeta: [api-agente]
atualizado: 2026-12-07
---

# Arquitetura — `api-agente`

Assistente AI Native: conversa com o usuário e opera as funcionalidades **exclusivamente** pelos contratos CQRS, **com as capacidades do usuário do chat**. Isolado dos microsserviços (invariante 4). Ficha operacional: `04-componentes/api-agente/README.md`; segurança detalhada: [`03-arquitetura/01-sistema/05-seguranca-e-autenticacao/assistente-com-capacidades-do-usuario.md`](../../01-sistema/05-seguranca-e-autenticacao/assistente-com-capacidades-do-usuario.md).

| Item | Definição |
|---|---|
| Endereço | `my-family-pal.com/agent/*` (dev: `dev.`) |
| Compute | Alvo **Amazon Bedrock AgentCore Runtime** (sessão isolada por conversa); plano B **Lambda com response streaming** atrás de API Gateway REST — sujeito a PoC ([ADR-0007](../../01-sistema/02-decisoes-adr/0007-compute-api-agente.md); análise em `03-arquitetura/01-sistema/07-infraestrutura/analise-compute-microsservicos.md`) |
| Empacotamento | Servidor HTTP em container com o contrato do AgentCore (`/invocations`, `/ping`, porta 8080), executável em Lambda via Lambda Web Adapter (ADR-0007) |
| Linguagem | TypeScript / Node.js (ADR-0016) |
| LLM | Amazon Bedrock (Converse/ConverseStream com uso de ferramentas) + Guardrails (ADR-0024) |
| Dados próprios | DynamoDB `mfp-<env>-agente`: conversas, `PendingAction`, auditoria, cotas (CMK; TTL) |
| Código | `codigo/servicos/api-agente` |

## Módulos

```
codigo/servicos/api-agente/src/
├── http/          servidor (/invocations, /ping); roteia ações lógicas; streaming
├── auth/          validação do JWT do Cognito (JWKS, iss, token_use, client_id, exp, escopo mfp-agent/chat)
├── context/       contexto da requisição: uid, família ativa, papel (claims) + QRY-GetMyContext
├── tools/         registro de ferramentas gerado de codigo/contratos (x-assistant.*)
├── policy/        filtro de ferramentas por escopo/papel, regras de confirmação, marcação de conteúdo de terceiros
├── executor/      execução determinística: valida schema, fixa contexto, chama /api com o token do usuário
├── confirmations/ PendingAction (hash, expiração, confirmação/rejeição)
├── llm/           adaptador do Bedrock (modelo por configuração), Guardrails, montagem de prompt
├── memory/        histórico da conversa (janela + resumo), TTL
├── audit/         AgentAuditRecord + métricas
└── quotas/        limites por usuário/família (mensagens, tokens, ferramentas por turno)
```

Orquestração: laço próprio e enxuto sobre a API Converse do Bedrock (o modelo propõe, o executor decide e executa). Frameworks de agente (ex.: Strands Agents, LangGraph) podem ser usados para o laço, desde que o executor, a política e a confirmação continuem sendo código nosso e testável (pergunta 1).

## Ações lógicas (API do agente)

| Ação | Descrição |
|---|---|
| `POST /agent/v1/conversations` | Cria conversa (sessão) |
| `POST /agent/v1/conversations/{id}/messages` | Envia mensagem; resposta em streaming (texto, chamadas de ferramenta em andamento, cartões de confirmação) |
| `POST /agent/v1/pending-actions/{id}/confirm` · `/reject` | Confirmação estruturada da UI |
| `GET /agent/v1/conversations/{id}` · `DELETE` | Histórico e exclusão pelo usuário |

No AgentCore Runtime todas chegam em `/invocations` (reescrita de path no CloudFront) e o servidor roteia pelo campo `action` do corpo; o `conversationId` é o identificador de sessão do runtime.

## Autenticação e autorização

- JWT validado **em código** em toda chamada, além do autorizador de entrada do runtime (defesa em profundidade).
- Para os serviços, o agente **repassa o access token do usuário** (ADR-0017); não tem credencial própria para `/api` nem permissão IAM em tabelas de domínio. Permissões IAM do agente: Bedrock (modelos/guardrail permitidos), tabela própria, KMS da própria chave, logs/traces.
- Obtenção do token de saída centralizada em `getDownstreamToken(context)` para permitir a evolução para token derivado (opção B).

## Comunicação com os serviços

- Chama somente `https://<api do ambiente>/api/<servico>/v1/...` (lista de hosts permitidos); sem ferramenta HTTP genérica.
- Cabeçalhos: `Authorization` (token do usuário), `Idempotency-Key` (uma por ação confirmada/executada), `X-Correlation-Id`, `X-Conversation-Id`, `traceparent`.
- Resultados das queries entram no contexto do modelo delimitados como dados; campos sensíveis só quando a tarefa exige.

## Estado e cache

Sem cache de dados de domínio (sempre consulta os serviços). Estado: histórico da conversa e ações pendentes na tabela própria; sessão do runtime é efêmera.

## Observabilidade

Logs sem conteúdo de mensagens em produção (ADR-0014), tracing 100% enquanto o volume for baixo, métricas de tokens/custo por família (sem ID em dimensão de métrica — vai em log/EMF conforme ADR-0011), taxa de confirmações/rejeições, `403` vindos dos serviços. Avaliação contínua em `06-qualidade`. Ver [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

## Perguntas em aberto

1. Laço próprio sobre Converse ou framework de agentes? Se o melhor framework for Python, abrir exceção ao ADR-0016.
2. Modelo(s) inicial(is) do Bedrock e orçamento por família.
3. Conversas: a retenção padrão de 90 dias já está proposta em `RNF-PRIV-007` (`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`) e no modelo de dados (`03-arquitetura/01-sistema/04-dados`, seção 5), aguardando validação; segue em aberto só se o usuário pode desativar o histórico.
