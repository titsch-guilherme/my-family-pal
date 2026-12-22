---
id: ARQ-COMP-MCP-MEMBROS
status: proposto
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp, ADR-0084, ADR-0015, ADR-0017, ADR-0033]
afeta: [mcp-membros, servico-identidade-familia]
atualizado: 2026-12-22
---

# Arquitetura — `mcp-membros`

Servidor MCP para membros liberados um a um: expõe as ferramentas do assistente ao cliente de IA da pessoa. Decisão: [ADR-0084](../../01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md). Ficha: `04-componentes/mcp-membros/README.md`.

| Item | Definição |
|---|---|
| Endereço | `https://my-family-pal.com/mcp` (dev: `https://dev.my-family-pal.com/mcp`) |
| Stack | Node 26.14.0 + Fastify 5.12.8 num Lambda (ADR-0006, ADR-0033), Streamable HTTP, sem estado entre requisições |
| Estado próprio | Tabela DynamoDB com ids de confirmação (TTL de 5 minutos) e contadores de limite |
| Estado de outro dono | Liberação, aceite e clientes conectados, no `servico-identidade-familia`: o app lê e desconecta por `/api`, e retirar a liberação ou o aceite desconecta tudo na mesma gravação. O `mcp-membros` só informa a conexão e o último uso, na conferência de cada chamada (contrato interno a definir com o código do servidor) |
| Código | `codigo/servicos/mcp-membros` (a criar) |
| Isolamento | Não é o `api-agente` nem o `mcp-backoffice`; não chama modelo de linguagem; sem acesso direto a tabelas de serviços |

## Fluxo de uma chamada

```mermaid
sequenceDiagram
  participant C as Cliente de IA (membro)
  participant M as mcp-membros
  participant P as Pool das famílias (Cognito)
  participant I as servico-identidade-familia
  participant T as Emissor de token derivado
  participant S as Serviço de destino (/api)
  C->>M: chamada sem token
  M-->>C: 401 + resource_metadata
  C->>P: Authorization Code + PKCE (conta do app)
  P-->>C: token (aud: mcp, escopo mfp-mcp/use)
  C->>M: tools/call delete_recipe
  M->>I: liberação ativa e aceite vigente?
  I-->>M: sim
  M-->>C: prévia + confirmation_id
  C->>M: tools/call delete_recipe + confirmation_id
  M->>I: liberação ativa e aceite vigente?
  M->>T: troca (sub da pessoa, escopo da ferramenta)
  T-->>M: token derivado (até 5 min, act: mcp-membros)
  M->>S: CMD-DeleteRecipe (token derivado, Idempotency-Key)
  S-->>M: resultado (actor.via = mcp)
  M-->>C: resultado
```

## Camadas (hexagonal, como os serviços)

- `domain`: ferramenta, nível de confirmação efetivo, prévia, confirmação, limite.
- `application`: listar ferramentas por papel, executar (leitura, escrita direta, escrita em duas etapas, só no app).
- `adapters/inbound`: `POST /mcp`, `GET /.well-known/oauth-protected-resource/mcp`, validação do JWT.
- `adapters/outbound`: consulta de liberação, emissor de token derivado, cliente HTTP de `/api`, DynamoDB, evento de ação.
- `generated/`: ferramentas geradas dos contratos com `x-assistant.exposed`, com teste de paridade.

## Segurança

- Valida emissor, assinatura, validade, audiência, `client_id` e escopo (RNF-MCPMEM-SEG-002).
- O token do cliente nunca é repassado; o derivado nunca é devolvido nem registrado em log (RNF-MCPMEM-SEG-003).
- Os autorizadores de `/api` e `/agent` não aceitam o app client do MCP.

## Observabilidade

Logs pino com os campos obrigatórios, sem parâmetros das ferramentas. Métricas por ferramenta: chamadas, recusas por falta de liberação, prévias não confirmadas e respostas `open_in_app`.
