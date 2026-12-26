---
status: ativo
---
# 2026-12-24: Servidor MCP do backoffice (05)

- Pedido: a frente do servidor MCP, `RF-BKO-MCP-001` a `-008` ([prompt](../../98-prompt/2026-12-24-003-servidor-mcp-do-backoffice.md)).
- **Escrito:** `codigo/servicos/mcp-backoffice`, com 87 ferramentas geradas dos contratos administrativos, login do operador, papéis, prévia e confirmação, erros e limite; CI `ci-mcp-backoffice`; o componente `mcp-backoffice` nas ferramentas de specs, validação e auditoria.
- **Decidido pelo responsável:** DEC-1460, a passkey libera só aquela ação. **A revisar por ele:** DEC-1461, servidor sem tabela própria.
- **Abertas:** DIV-1460 (revelação em duas etapas, com a thread das fichas) e DIV-1461 (listas acima de 100 itens).
- **Falta:** publicar em `dev`; a página de aprovação com a passkey e a cobrança dela na API para o canal `mcp`; os clientes conectados (`RF-BKO-MCP-007`), depois da trilha de auditoria; e, na publicação, conferir se a descoberta do Cognito anuncia PKCE (`code_challenge_methods_supported`), que os clientes MCP exigem.
- Faixa desta thread: 1460 a 1479 para DEC, DIV e PQ. Rodadas r50 a r59.
- **Primeiro cliente real em `dev`:** o Claude Code conectou com a passkey e recebeu zero ferramentas, porque a lista usava os papéis do token. Corrigido: ela usa os papéis que a API de gestão devolve (DEC-1469, a revisar). O caso adiado do revelar (`RF-BKO-MCP-005` C03) entrou no mesmo PR.
- **DIV-1461 corrigida:** nenhuma lista da API de gestão passa de 100 itens por chamada, e o histórico do item do catálogo base ganhou cursor.
- **Clientes conectados (PR 657) e a correção seguinte:** "Sair de todos" e desativar guardam o instante da saída, então cortam também o login que ainda não tinha chamado a API; redefinir os métodos passa a cortar os clientes da conta antiga, que saem da lista na hora.
- **r52 aprovada pelo responsável (2026-12-25):** a RN-BKO-MCP-003 e o C03 do RF-BKO-MCP-003 dizem o que o código já faz, a lista segue os papéis que a API tem naquele momento (DEC-1469, confirmada).
- **Provado em `dev` com um cliente MCP real e um operador de teste (2026-12-25):** conectar com o login do painel, listar só as ferramentas do papel, receber 403 fora dele e ser desconectado em "Minha conta" com a recusa na chamada seguinte.
- **Confirmado pelo responsável em `dev` (2026-12-25 02:56 UTC):** com o login dele, o cliente MCP lista as operações e as famílias. Fecha a prova da correção do PR 599.
