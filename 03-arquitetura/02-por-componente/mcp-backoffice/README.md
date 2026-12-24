---
id: ARQ-COMP-MCP-BACKOFFICE
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp, ADR-0060, ADR-0061, ADR-0062, ADR-0033]
afeta: [mcp-backoffice]
atualizado: 2026-12-24
---

# Arquitetura — `mcp-backoffice`

Servidor MCP do backoffice: expõe todas as operações da API de gestão como ferramentas MCP para clientes de IA usados pelos operadores. Decisão: [ADR-0062](../../01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md). Ficha: `04-componentes/mcp-backoffice/README.md`.

| Item | Definição |
|---|---|
| Endereço | `https://admin.my-family-pal.com/mcp` (dev: `admin.dev.my-family-pal.com/mcp`), mesma distribuição CloudFront do backoffice |
| Stack | Node 26.14.0 + Fastify 5.12.8 num Lambda (ADR-0006, ADR-0033), transporte Streamable HTTP do MCP, sem estado entre requisições |
| Estado | Nenhum. A prévia e o id de confirmação são da API de gestão, que já os cobra em todos os canais (DEC-181, DEC-1461). O registro de clientes conectados entra com o `RF-BKO-MCP-007` |
| Código | [`codigo/servicos/mcp-backoffice`](../../../codigo/servicos/mcp-backoffice/README.md) |
| Isolamento | Não é o `api-agente` (invariante 4); não chama modelo de linguagem; sem acesso direto a tabelas de serviços |

## Fluxo de uma chamada

```mermaid
sequenceDiagram
  participant C as Cliente MCP (operador)
  participant M as mcp-backoffice
  participant A as Pool do backoffice (Cognito)
  participant G as API de gestão (Admin*)
  C->>M: chamada sem token
  M-->>C: 401 + resource_metadata
  C->>A: Authorization Code + PKCE (passkey)
  A-->>C: token do operador (aud: endereço do MCP, escopo use)
  C->>M: tools/call block_user (token)
  M->>G: CMD-AdminBlockUser dryRun (mesmo token)
  G-->>M: prévia
  M-->>C: prévia + confirmation_id
  C->>M: tools/call block_user + confirmation_id
  M->>G: CMD-AdminBlockUser (mesmo token, Idempotency-Key)
  G-->>M: resultado (trilha com channel=mcp)
  M-->>C: resultado
```

## Camadas (hexagonal, como os serviços)

- `domain`: ferramenta derivada do contrato, resposta (prévia ou resultado), erros e limite de chamadas.
- `application`: listar as ferramentas dos papéis do operador, lidos da API de gestão a cada lista e não do token (DEC-1469), e executar ferramenta (leitura direta; escrita em duas etapas). A etapa sai do servidor, nunca do modelo: sem `confirmationId`, a chamada vai como prévia.
- `adapters/inbound`: rotas MCP (`POST /mcp`, `GET /.well-known/oauth-protected-resource/mcp`), validação JWT do pool do backoffice.
- `adapters/outbound`: validação do token no pool do backoffice e cliente HTTP da API de gestão (repassa o token do operador).
- `generated/`: lista gerada dos contratos `codigo/contratos/*/admin`, de onde saem as ferramentas (não editar à mão) + teste de paridade.

## Segurança

- Valida emissor, assinatura, validade, audiência (o endereço do servidor, RFC 8707), `client_id` (app clients `mcp-*`) e escopo; recusa o resto (RNF-MCPBKO-SEG-001).
- A passkey libera uma ação de cada vez, nunca o login do cliente (DEC-1460). A confirmação dessas ações devolve `reauth_required` com `approvalUrl`: a página do painel onde o operador vê o cliente, a ação, o alvo e o efeito, e aprova. Só depois a mesma confirmação executa. As operações dessa página não viram ferramenta, e a API as recusa fora do canal `web` (DEC-1464).
- O token do operador é repassado só para a API de gestão no mesmo domínio; nunca para terceiros.
- Nenhum papel de IAM com acesso a dados de famílias (RNF-MCPBKO-SEG-003).

## Observabilidade

Logs pino com os campos obrigatórios (sem parâmetros das ferramentas); métricas por ferramenta (chamadas, erros, prévias não confirmadas); a trilha de auditoria é escrita pela API de gestão.
