---
id: UA-IA-MCP
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp, 01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas]
afeta: [mcp-membros, api-agente]
atualizado: 2026-12-22
---

# uso-via-assistente — acesso-por-mcp

**Assistente do app:** nenhuma ferramenta. Aceitar o aviso, conectar e desconectar clientes são ações de conta, feitas só pela interface (`RN-IA-LIMITES-006`). Se a pessoa perguntar, o assistente explica e indica a tela.

**MCP para membros:** esta capacidade é um segundo canal para as ferramentas do [catálogo](../../catalogo-de-ferramentas/README.md). Ela não cria ferramentas próprias.

| | Assistente | MCP para membros | MCP do backoffice |
|---|---|---|---|
| Quem usa | Qualquer membro com conta | Adulto liberado, um a um | Operador |
| Onde | No app | No cliente de IA da pessoa | No cliente de IA do operador |
| Login | Conta do app | Conta do app | Pool do backoffice (passkey e MFA) |
| Modelo de linguagem | O do produto, com teto mensal | O do cliente da pessoa | O do cliente do operador |
| Confirmação simples | Botão no app | Prévia e id de confirmação | Prévia e id de confirmação |
| Confirmação reforçada | Botão com o impacto | Só no app | Id de confirmação e passkey |
| Decisão técnica | ADR-0017 | ADR-0084 | ADR-0062 |
