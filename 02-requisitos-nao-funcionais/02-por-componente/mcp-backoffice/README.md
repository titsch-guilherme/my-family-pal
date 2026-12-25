---
id: RNF-MCPBKO
status: proposto
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README, 01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp, ADR-0062]
afeta: [mcp-backoffice]
atualizado: 2026-12-24
---
# mcp-backoffice

Servidor MCP do backoffice em `admin.my-family-pal.com/mcp` (`admin.dev.my-family-pal.com/mcp` em dev), recurso OAuth do pool do backoffice (ADR-0060, ADR-0062). Só igual ou mais restritivo que os RNF de sistema.

| ID | Requisito | Métrica | Meta (proposta) | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-MCPBKO-SEG-001 | Só tokens do pool do backoffice, emitidos para o servidor e para clientes cadastrados | Tokens indevidos aceitos | 0: recusa token do pool das famílias, de outro app client, sem o escopo `<endereço do MCP>/use` ou sem o servidor como destino (DEC-1463), vencido ou com assinatura inválida; 401 com `resource_metadata` | Testes negativos de autorização na CI | RNF-SEG-015, RNF-ADMIN-SEG-005 | proposto |
| RNF-MCPBKO-SEG-002 | Nenhuma escrita sem a segunda etapa | Escritas sem confirmação | 0; id de confirmação de uso único, 5 min, preso a operador, operação e parâmetros; irreversíveis só com passkey de até 5 min | Testes de contrato de todas as ferramentas de escrita (gerados do catálogo) | RNF-AGENTE-SEG-* (mesmo princípio) | proposto |
| RNF-MCPBKO-SEG-003 | Sem credencial própria para dados | Chamadas à API sem o token do operador | 0; o servidor não tem papel de IAM nem segredo com acesso a dados das famílias | Revisão do IaC e teste de que a API recebe o `sub` do operador | RNF-SEG-008 | proposto |
| RNF-MCPBKO-SEG-004 | Conteúdo das famílias tratado como dado | Comportamento | Texto vindo dos dados volta como conteúdo estruturado; casos de injeção no conjunto de testes não disparam escrita | Conjunto de testes de injeção (sem modelo: verifica que nada é executado sem confirmação) | RNF-AGENTE-SEG-006 | proposto |
| RNF-MCPBKO-MANUT-001 | Paridade com o catálogo administrativo | Operações sem ferramenta | 0 (ferramentas geradas dos schemas `admin`; teste de paridade bloqueia o PR) | Teste de paridade na CI | RNF-MANUT-006 | proposto |
| RNF-MCPBKO-DESEMP-001 | Pouco custo de tempo sobre a API | Tempo extra | p95 <= 300 ms acima da operação da API de gestão; partida a frio <= 1,5 s | Métricas do Lambda e teste de carga em `dev` | RNF-DESEMP-006 | proposto |
| RNF-MCPBKO-COMPAT-001 | Protocolo e clientes suportados | Compatibilidade | Transporte Streamable HTTP e autorização da especificação MCP 2025-11-25 ou mais nova; Claude Code e Claude Desktop/claude.ai testados a cada versão do servidor | Teste de conexão com os clientes cadastrados (manual, evidência no PR) | — | proposto |
| RNF-MCPBKO-OBS-001 | Auditoria e telemetria sem dado sensível | Campos | Toda chamada com `actor.channel = mcp`, cliente e id de correlação na trilha; logs operacionais sem parâmetros de ferramenta, termos de busca ou valores sensíveis | Varredura de logs em `dev` | RNF-OBS-007, ADR-0014 | proposto |
| RNF-MCPBKO-CUSTO-001 | Custo zero sem uso | Custo fixo | Lambda + DynamoDB sob demanda; nenhum recurso pago parado | AWS Budgets e revisão do IaC | RNF-ESCAL-002 | proposto |

## Perguntas em aberto

- O claude.ai aceita client id pré-registrado sem segredo (ADR-0062, pergunta 1)?

## Estratégia de verificação

Cada requisito indica a verificação na tabela; resultados vão para `06-qualidade/rastreabilidade`. Ficha: `04-componentes/mcp-backoffice/README.md`; arquitetura: `03-arquitetura/02-por-componente/mcp-backoffice/`.
