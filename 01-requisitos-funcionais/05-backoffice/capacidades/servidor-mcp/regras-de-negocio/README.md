---
id: RN-BKO-MCP
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp]
afeta: [mcp-backoffice]
atualizado: 2026-12-24
---

# regras-de-negocio — servidor-mcp

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-MCP-001 | **Login:** o servidor é um recurso protegido OAuth; publica os metadados do recurso protegido (com o emissor do pool do backoffice) e aceita só tokens desse pool, emitidos para ele (audiência própria), obtidos pelo login do operador com PKCE. Só clientes MCP cadastrados no pool se autorizam; cadastro dinâmico de clientes desconhecidos não é aceito. O token nunca é repassado a terceiros. | pedido (2026-12-13); ADR-0062 | RF-BKO-MCP-001 |
| RN-BKO-MCP-002 | **Paridade total:** para cada operação do catálogo administrativo existe uma ferramenta MCP gerada do mesmo schema (nome em minúsculas com `_`, mesma entrada, mesma saída, mesmos erros). A ferramenta chama a API de gestão com o token do operador; não tem lógica de negócio própria. Ficam de fora só quatro operações, que a API recusa fora do canal `web`: as duas da página de aprovação (`RN-BKO-MCP-004`), porque um cliente de IA não pode aprovar o próprio pedido, e as duas das próprias passkeys (`DEC-1414`), porque ele não pode mexer no que protege o login. Um teste automatizado compara o catálogo com a lista de ferramentas e falha quando falta alguma outra. | pedido (2026-12-13); princípio P1 | RF-BKO-MCP-002 |
| RN-BKO-MCP-003 | **Papel:** a lista de ferramentas é filtrada pelos papéis que a API de gestão tem do operador naquele momento, e não pelos do token (DEC-1469); a API reverifica em toda chamada (`RN-BKO-ACESSO-007`). Se a API recusa ou não responde, o cliente recebe o motivo, nunca uma lista vazia. | `RN-BKO-ACESSO-007` | RF-BKO-MCP-003 |
| RN-BKO-MCP-004 | **Duas etapas:** toda ferramenta que muda dados devolve primeiro uma prévia (efeito em linguagem simples, alvo, contagens) e um id de confirmação de uso único, válido por 5 minutos e preso aos mesmos parâmetros e ao mesmo operador; só a segunda chamada com o id executa. Ações que pedem a passkey (`RN-BKO-ACESSO-005`) também exigem uma aprovação no navegador: a confirmação devolve um link para uma página do painel, que mostra o cliente que pediu, a ação, o alvo e o efeito. A passkey dada ali libera só aquela confirmação, uma vez e até ela vencer; login recente do cliente não libera nada. As ferramentas levam as anotações de MCP de leitura, escrita e destrutiva. | derivado (segurança de agentes) | RF-BKO-MCP-004 |
| RN-BKO-MCP-005 | **Motivo e dado sensível:** ferramentas que leem ou mudam dados de uma família têm o parâmetro obrigatório de motivo; dado sensível volta escondido até `reveal_sensitive_data` (`RN-BKO-VISAO-005`); a revelação vale em todos os canais do mesmo operador. | `RN-BKO-VISAO-002`, `-005` | RF-BKO-MCP-005 |
| RN-BKO-MCP-006 | **Respostas longas:** listas paginadas com até 100 itens por chamada e cursor; relatórios de lote e exportações voltam como recurso para baixar, com o resumo no texto. | derivado; | RF-BKO-MCP-006 |
| RN-BKO-MCP-007 | **Clientes conectados:** cada login de um operador num cliente (o painel, a API ou um cliente MCP) fica registrado como uma conexão, com o cliente, a data e o último uso. O aparelho não aparece, porque nem o login nem os clientes o informam. O próprio operador ou um administrador da plataforma pode desconectá-la, e a API de gestão recusa a chamada seguinte dela (DEC-1465). Desativar o operador corta todas. | derivado | RF-BKO-MCP-007 |
| RN-BKO-MCP-008 | **Erros e conteúdo:** erros voltam com código estável e mensagem que diz o que fazer (corrigir, esperar, perguntar ao operador); limite de 20 chamadas por segundo por operador, contado em cada instância do servidor, com o limite da API por cima (DEC-1461). Textos que vêm dos dados das famílias são devolvidos como conteúdo de usuário, nunca como instrução, e nenhuma escrita acontece sem a segunda etapa. | derivado; RNF-MCPBKO-SEG-002 | RF-BKO-MCP-008 |

## Mensagens (códigos de erro)

| Situação | Código |
|---|---|
| Cliente não cadastrado | `client_not_allowed` |
| Papel não permite | `role_not_allowed` |
| Sem motivo | `reason_required` |
| Confirmação vencida, usada ou com parâmetros diferentes | `confirmation_invalid` |
| Precisa da passkey | `reauth_required` (com o link) |
| Limite | `rate_limited` |
