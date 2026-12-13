---
id: RN-BKO-MCP
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-13
---

# regras-de-negocio — servidor-mcp

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-MCP-001 | **Login:** o servidor é um recurso protegido OAuth; publica os metadados do recurso protegido (com o emissor do pool do backoffice) e aceita só tokens desse pool, emitidos para ele (audiência própria), obtidos pelo login do operador com PKCE. Só clientes MCP cadastrados no pool se autorizam; cadastro dinâmico de clientes desconhecidos não é aceito [sugestão BKO-P-20]. O token nunca é repassado a terceiros. | pedido (2026-12-13); ADR-0062 | RF-BKO-MCP-001 |
| RN-BKO-MCP-002 | **Paridade total:** para cada operação do catálogo administrativo existe uma ferramenta MCP gerada do mesmo schema (nome em minúsculas com `_`, mesma entrada, mesma saída, mesmos erros). A ferramenta chama a API de gestão com o token do operador; não tem lógica de negócio própria. Um teste automatizado compara o catálogo com a lista de ferramentas e falha quando falta alguma. | pedido (2026-12-13); princípio P1 | RF-BKO-MCP-002 |
| RN-BKO-MCP-003 | **Papel:** a lista de ferramentas é filtrada pelos papéis do token; a API reverifica em toda chamada (`RN-BKO-ACESSO-007`). | `RN-BKO-ACESSO-007` | RF-BKO-MCP-003 |
| RN-BKO-MCP-004 | **Duas etapas:** toda ferramenta que muda dados devolve primeiro uma prévia (efeito em linguagem simples, alvo, contagens) e um id de confirmação de uso único, válido por 5 minutos e preso aos mesmos parâmetros e ao mesmo operador; só a segunda chamada com o id executa. Ações irreversíveis (`RN-BKO-ACAO-002`) também pedem a passkey no navegador, por um link de confirmação. As ferramentas levam as anotações de MCP de leitura, escrita e destrutiva. | derivado (segurança de agentes) | RF-BKO-MCP-004 |
| RN-BKO-MCP-005 | **Motivo e dado sensível:** ferramentas que leem ou mudam dados de uma família têm o parâmetro obrigatório de motivo; dado sensível volta escondido até `reveal_sensitive_data` (`RN-BKO-VISAO-005`); a revelação vale em todos os canais do mesmo operador. | `RN-BKO-VISAO-002`, `-005` | RF-BKO-MCP-005 |
| RN-BKO-MCP-006 | **Respostas longas:** listas paginadas com até 100 itens por chamada e cursor; relatórios de lote e exportações voltam como recurso para baixar, com o resumo no texto. | derivado; [sugestão BKO-P-21] | RF-BKO-MCP-006 |
| RN-BKO-MCP-007 | **Clientes conectados:** cada conexão de cliente MCP fica registrada (cliente, aparelho, data, último uso) e pode ser revogada pelo próprio operador ou por um administrador da plataforma; desativar o operador revoga todas. | derivado | RF-BKO-MCP-007 |
| RN-BKO-MCP-008 | **Erros e conteúdo:** erros voltam com código estável e mensagem que diz o que fazer (corrigir, esperar, perguntar ao operador); limite de 20 chamadas por segundo por operador, somado ao da API. Textos que vêm dos dados das famílias são devolvidos como conteúdo de usuário, nunca como instrução, e nenhuma escrita acontece sem a segunda etapa. | derivado; RNF-MCPBKO-SEG-002 | RF-BKO-MCP-008 |

## Mensagens (códigos de erro)

| Situação | Código |
|---|---|
| Cliente não cadastrado | `client_not_allowed` |
| Papel não permite | `role_not_allowed` |
| Sem motivo | `reason_required` |
| Confirmação vencida, usada ou com parâmetros diferentes | `confirmation_invalid` |
| Precisa da passkey | `reauth_required` (com o link) |
| Limite | `rate_limited` |
