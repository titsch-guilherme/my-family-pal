---
id: RN-BKO-API
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, mcp-backoffice, web-admin-app]
atualizado: 2026-12-13
---

# regras-de-negocio — api-de-gestao

Dados de saúde e de dependentes: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-API-001 | **Acesso:** só com token do pool do backoffice emitido para um operador (autorização com PKCE, `RN-BKO-ACESSO-003`). Não há chave de API fixa nem conta de serviço na v1. O papel é reverificado em toda chamada. | pedido (2026-12-13); [sugestão BKO-P-17] | RF-BKO-API-001 |
| RN-BKO-API-002 | **Uma operação, três canais:** toda operação do backoffice (consulta, ação de família, alteração de dados de membro, catálogo, operadores, trilha) existe na API de gestão; o frontend e o MCP só chamam a API. Consultas e comandos sobre uma família exigem motivo (`RN-BKO-VISAO-002`); dados sensíveis seguem `RN-BKO-VISAO-005` também na API. | princípio P1 | RF-BKO-API-002 a -006, -009 |
| RN-BKO-API-003 | **Espelho administrativo:** a alteração de dados de membro e família usa os mesmos casos de uso dos comandos do app (cardápio, receitas, alimentos, metas, restrições, treinos, objetivos), com as mesmas validações, recálculos e eventos. Muda só quem autoriza (papel de operador em vez de membro da família) e quem é o autor (`actor.type = operator`). O backoffice nunca escreve direto no banco. | ADR-0061; princípio P6 | RF-BKO-API-003 a -005, -009 |
| RN-BKO-API-004 | **Autor visível:** o que a equipe cria ou altera aparece para a família com o autor "Equipe My Family Pal", sem o nome do operador; a trilha guarda o operador, o motivo e o canal. Na v1 a família não recebe aviso no app [sugestão BKO-P-15]. Registros feitos pelo próprio membro (diário, sessões de treino, progresso) são só leitura para o operador. | [sugestão BKO-P-15] | RF-BKO-API-003 a -005, -009 |
| RN-BKO-API-005 | **Contrato:** formato das rotas administrativas (`/api/<serviço>/v<major>/queries/Admin<Nome>` e `/commands/Admin<Nome>`); documento OpenAPI gerado dos JSON Schemas em `codigo/contratos`, publicado em `/api/docs` só para operadores autenticados; mudança incompatível cria nova versão e a anterior vale por pelo menos 90 dias. | ADR-0061; catálogo CQRS §2.2 | RF-BKO-API-007 |
| RN-BKO-API-006 | **Repetição e limites:** todo comando aceita `Idempotency-Key` (24 horas); limite de 20 chamadas por segundo e 10.000 por dia por operador; erros no formato de problema (RFC 9457) com código estável e id de correlação. | ADR-0018; ADR-0061 | RF-BKO-API-008 |

## Mensagens (códigos de erro)

| Situação | Código |
|---|---|
| Sem motivo | `reason_required` |
| Papel não permite | `role_not_allowed` |
| Dado sensível não revelado | `sensitive_not_revealed` |
| Precisa reautenticar | `reauth_required` |
| Regra do domínio recusou | o mesmo código do serviço de origem |
