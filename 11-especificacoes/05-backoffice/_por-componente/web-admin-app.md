---
id: ESP-FILA-ADMIN-BKO
status: gerado
afeta: [web-admin-app]
atualizado: 2026-12-24
---

# Fila de `web-admin-app` — 05-backoffice

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `web-admin-app` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> web-admin-app "em implementação" --responsavel <quem>`) e siga a spec.

## Design system (web-app)

Implemente antes das telas que os usam (podem ser feitos em paralelo entre si).

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| Avatar | [Avatar/web-app.md](../../00-design-system/Avatar/web-app.md) | em implementação | pronta |
| Badge | [Badge/web-app.md](../../00-design-system/Badge/web-app.md) | em implementação | pronta |
| Banner | [Banner/web-app.md](../../00-design-system/Banner/web-app.md) | em implementação | pronta |
| Button | [Button/web-app.md](../../00-design-system/Button/web-app.md) | em implementação | pronta |
| Card | [Card/web-app.md](../../00-design-system/Card/web-app.md) | a atualizar | pronta |
| Checkbox | [Checkbox/web-app.md](../../00-design-system/Checkbox/web-app.md) | em implementação | pronta |
| Chip | [Chip/web-app.md](../../00-design-system/Chip/web-app.md) | a fazer | pronta |
| DataTable | [DataTable/web-app.md](../../00-design-system/DataTable/web-app.md) | a fazer | pronta |
| EmptyState | [EmptyState/web-app.md](../../00-design-system/EmptyState/web-app.md) | em implementação | pronta |
| Field | [Field/web-app.md](../../00-design-system/Field/web-app.md) | em implementação | pronta |
| InlineConfirm | [InlineConfirm/web-app.md](../../00-design-system/InlineConfirm/web-app.md) | a fazer | pronta |
| NavigationRail | [NavigationRail/web-app.md](../../00-design-system/NavigationRail/web-app.md) | a atualizar | pronta |
| ProgressBar | [ProgressBar/web-app.md](../../00-design-system/ProgressBar/web-app.md) | em implementação | pronta |
| SegmentedControl | [SegmentedControl/web-app.md](../../00-design-system/SegmentedControl/web-app.md) | a fazer | pronta |
| Sheet | [Sheet/web-app.md](../../00-design-system/Sheet/web-app.md) | a atualizar | pronta |
| Snackbar | [Snackbar/web-app.md](../../00-design-system/Snackbar/web-app.md) | a atualizar | pronta |
| StatGroup | [StatGroup/web-app.md](../../00-design-system/StatGroup/web-app.md) | a fazer | pronta |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-BKO-ACESSO-001 | Entrar com passkey | [spec](../acesso-de-operadores/RF-BKO-ACESSO-001/web-admin-app.md) | a fazer | pronta |  |
| 2 | RF-BKO-ACESSO-002 | Primeiro acesso: cadastrar passkey e método de reserva | [spec](../acesso-de-operadores/RF-BKO-ACESSO-002/web-admin-app.md) | a fazer | pronta |  |
| 3 | RF-BKO-ACESSO-003 | Um login para o frontend, a API e o MCP | [spec](../acesso-de-operadores/RF-BKO-ACESSO-003/web-admin-app.md) | a fazer | pronta |  |
| 4 | RF-BKO-ACESSO-004 | Reautenticar antes de ação irreversível | [spec](../acesso-de-operadores/RF-BKO-ACESSO-004/web-admin-app.md) | a fazer | pronta |  |
| 5 | RF-BKO-ACESSO-005 | Sessão com prazo e saída | [spec](../acesso-de-operadores/RF-BKO-ACESSO-005/web-admin-app.md) | a fazer | pronta |  |
| 6 | RF-BKO-ACESSO-006 | Gerir operadores | [spec](../acesso-de-operadores/RF-BKO-ACESSO-006/web-admin-app.md) | a fazer | pronta |  |
| 7 | RF-BKO-ACESSO-007 | Papel limita o que aparece e o que executa | [spec](../acesso-de-operadores/RF-BKO-ACESSO-007/web-admin-app.md) | a fazer | pronta |  |
| 8 | RF-BKO-ACESSO-008 | Recuperar o acesso quando perde a passkey | [spec](../acesso-de-operadores/RF-BKO-ACESSO-008/web-admin-app.md) | a fazer | pronta |  |
| 9 | RF-BKO-MCPMEM-001 | Liberar o MCP para um membro | [spec](../acesso-mcp-de-membros/RF-BKO-MCPMEM-001/web-admin-app.md) | a fazer | pronta |  |
| 10 | RF-BKO-MCPMEM-002 | Retirar o MCP de um membro | [spec](../acesso-mcp-de-membros/RF-BKO-MCPMEM-002/web-admin-app.md) | a fazer | pronta |  |
| 11 | RF-BKO-MCPMEM-003 | Ver quem tem acesso ao MCP | [spec](../acesso-mcp-de-membros/RF-BKO-MCPMEM-003/web-admin-app.md) | a fazer | pronta |  |
| 12 | RF-BKO-ACAO-001 | Bloquear e desbloquear usuário | [spec](../acoes-de-familia/RF-BKO-ACAO-001/web-admin-app.md) | a fazer | pronta |  |
| 13 | RF-BKO-ACAO-002 | Bloquear e desbloquear família | [spec](../acoes-de-familia/RF-BKO-ACAO-002/web-admin-app.md) | a fazer | pronta |  |
| 14 | RF-BKO-ACAO-003 | Encerrar as sessões do usuário | [spec](../acoes-de-familia/RF-BKO-ACAO-003/web-admin-app.md) | a fazer | pronta |  |
| 15 | RF-BKO-ACAO-004 | Cancelar convite pendente | [spec](../acoes-de-familia/RF-BKO-ACAO-004/web-admin-app.md) | a fazer | pronta |  |
| 16 | RF-BKO-ACAO-005 | Promover adulto a administrador da família | [spec](../acoes-de-familia/RF-BKO-ACAO-005/web-admin-app.md) | a fazer | pronta |  |
| 17 | RF-BKO-ACAO-006 | Remover membro da família | [spec](../acoes-de-familia/RF-BKO-ACAO-006/web-admin-app.md) | a fazer | pronta |  |
| 18 | RF-BKO-ACAO-007 | Exportar os dados de um usuário a pedido do titular | [spec](../acoes-de-familia/RF-BKO-ACAO-007/web-admin-app.md) | a fazer | pronta |  |
| 19 | RF-BKO-ACAO-008 | Excluir a conta a pedido do titular | [spec](../acoes-de-familia/RF-BKO-ACAO-008/web-admin-app.md) | a fazer | pronta |  |
| 20 | RF-BKO-ACAO-009 | Confirmação de um clique, resultado e desfazer | [spec](../acoes-de-familia/RF-BKO-ACAO-009/web-admin-app.md) | a fazer | pronta |  |
| 21 | RF-BKO-API-001 | Acessar a API com o login do operador | [spec](../api-de-gestao/RF-BKO-API-001/web-admin-app.md) | a fazer | pronta |  |
| 22 | RF-BKO-API-002 | Consultar usuários, famílias e dados dos membros pela API | [spec](../api-de-gestao/RF-BKO-API-002/web-admin-app.md) | a fazer | pronta |  |
| 23 | RF-BKO-API-003 | Gerir o cardápio de uma família pela API | [spec](../api-de-gestao/RF-BKO-API-003/web-admin-app.md) | a fazer | pronta |  |
| 24 | RF-BKO-API-004 | Gerir as receitas de uma família pela API | [spec](../api-de-gestao/RF-BKO-API-004/web-admin-app.md) | a fazer | pronta |  |
| 25 | RF-BKO-API-005 | Gerir alimentos, metas e restrições pela API | [spec](../api-de-gestao/RF-BKO-API-005/web-admin-app.md) | a fazer | pronta |  |
| 26 | RF-BKO-API-006 | Executar as ações de família pela API | [spec](../api-de-gestao/RF-BKO-API-006/web-admin-app.md) | a fazer | pronta |  |
| 27 | RF-BKO-API-007 | Contrato publicado e versionado | [spec](../api-de-gestao/RF-BKO-API-007/web-admin-app.md) | a fazer | pronta |  |
| 28 | RF-BKO-API-008 | Erros, limites e repetição segura | [spec](../api-de-gestao/RF-BKO-API-008/web-admin-app.md) | a fazer | pronta |  |
| 29 | RF-BKO-API-009 | Gerir treinos e objetivos de um membro pela API | [spec](../api-de-gestao/RF-BKO-API-009/web-admin-app.md) | a fazer | pronta |  |
| 30 | RF-BKO-CATBASE-001 | Consultar o catálogo base | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-001/web-admin-app.md) | a fazer | pronta |  |
| 31 | RF-BKO-CATBASE-002 | Enviar um lote e ver a prévia | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-002/web-admin-app.md) | a fazer | pronta |  |
| 32 | RF-BKO-CATBASE-003 | Aplicar o lote e acompanhar o processamento | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-003/web-admin-app.md) | a fazer | pronta |  |
| 33 | RF-BKO-CATBASE-004 | Desativar, reativar e verificar itens em lote | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-004/web-admin-app.md) | a fazer | pronta |  |
| 34 | RF-BKO-CATBASE-005 | Corrigir um item pela tela | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-005/web-admin-app.md) | a fazer | pronta |  |
| 35 | RF-BKO-CATBASE-006 | Revisar sugestões de produtos das famílias | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-006/web-admin-app.md) | a fazer | pronta |  |
| 36 | RF-BKO-CATBASE-007 | Desfazer um lote aplicado | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-007/web-admin-app.md) | a fazer | pronta |  |
| 37 | RF-BKO-CATBASE-008 | Histórico do item e dos lotes | [spec](../gestao-de-catalogo-base/RF-BKO-CATBASE-008/web-admin-app.md) | a fazer | pronta |  |
| 38 | RF-BKO-MCP-001 | Conectar um cliente MCP com o login do operador | [spec](../servidor-mcp/RF-BKO-MCP-001/web-admin-app.md) | a fazer | pronta |  |
| 39 | RF-BKO-MCP-002 | Toda operação do backoffice é uma ferramenta | [spec](../servidor-mcp/RF-BKO-MCP-002/web-admin-app.md) | a fazer | pronta |  |
| 40 | RF-BKO-MCP-003 | Ferramentas conforme o papel | [spec](../servidor-mcp/RF-BKO-MCP-003/web-admin-app.md) | a fazer | pronta |  |
| 41 | RF-BKO-MCP-004 | Confirmação em duas etapas para o que muda dados | [spec](../servidor-mcp/RF-BKO-MCP-004/web-admin-app.md) | a fazer | pronta |  |
| 42 | RF-BKO-MCP-005 | Motivo e dado sensível pelo MCP | [spec](../servidor-mcp/RF-BKO-MCP-005/web-admin-app.md) | a fazer | pronta |  |
| 43 | RF-BKO-MCP-006 | Lotes e resultados longos pelo MCP | [spec](../servidor-mcp/RF-BKO-MCP-006/web-admin-app.md) | a fazer | pronta |  |
| 44 | RF-BKO-MCP-007 | Ver e desconectar clientes MCP | [spec](../servidor-mcp/RF-BKO-MCP-007/web-admin-app.md) | a fazer | pronta |  |
| 45 | RF-BKO-MCP-008 | Erros e limites claros para o cliente | [spec](../servidor-mcp/RF-BKO-MCP-008/web-admin-app.md) | a fazer | pronta |  |
| 46 | RF-BKO-AUDIT-001 | Registrar leituras e ações de todos os canais | [spec](../trilha-de-auditoria/RF-BKO-AUDIT-001/web-admin-app.md) | a fazer | pronta |  |
| 47 | RF-BKO-AUDIT-002 | Consultar a trilha | [spec](../trilha-de-auditoria/RF-BKO-AUDIT-002/web-admin-app.md) | a fazer | pronta |  |
| 48 | RF-BKO-AUDIT-003 | Trilha imutável e com retenção definida | [spec](../trilha-de-auditoria/RF-BKO-AUDIT-003/web-admin-app.md) | a fazer | pronta |  |
| 49 | RF-BKO-USOIA-001 | Ver os parâmetros de uso do assistente em vigor | [spec](../uso-do-assistente/RF-BKO-USOIA-001/web-admin-app.md) | a fazer | pronta |  |
| 50 | RF-BKO-USOIA-002 | Alterar o teto mensal padrão por família | [spec](../uso-do-assistente/RF-BKO-USOIA-002/web-admin-app.md) | a fazer | pronta |  |
| 51 | RF-BKO-USOIA-003 | Definir uma exceção de teto para uma família | [spec](../uso-do-assistente/RF-BKO-USOIA-003/web-admin-app.md) | a fazer | pronta |  |
| 52 | RF-BKO-USOIA-004 | Alterar os limites por pedido do agente | [spec](../uso-do-assistente/RF-BKO-USOIA-004/web-admin-app.md) | a fazer | pronta |  |
| 53 | RF-BKO-USOIA-005 | Ver o consumo do assistente por família | [spec](../uso-do-assistente/RF-BKO-USOIA-005/web-admin-app.md) | a fazer | pronta |  |
| 54 | RF-BKO-USOIA-006 | Histórico das mudanças de parâmetro e volta ao valor anterior | [spec](../uso-do-assistente/RF-BKO-USOIA-006/web-admin-app.md) | a fazer | pronta |  |
| 55 | RF-BKO-USOIA-007 | Pausar e retomar o assistente de uma pessoa ou de uma família | [spec](../uso-do-assistente/RF-BKO-USOIA-007/web-admin-app.md) | a fazer | pronta |  |
| 56 | RF-BKO-USOIA-008 | Exigir confirmação a mais numa ferramenta do assistente | [spec](../uso-do-assistente/RF-BKO-USOIA-008/web-admin-app.md) | a fazer | pronta |  |
| 57 | RF-BKO-VISAO-001 | Buscar usuário ou família | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-001/web-admin-app.md) | a fazer | pronta |  |
| 58 | RF-BKO-VISAO-002 | Ficha do usuário | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-002/web-admin-app.md) | a fazer | pronta |  |
| 59 | RF-BKO-VISAO-003 | Ficha da família | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-003/web-admin-app.md) | a fazer | pronta |  |
| 60 | RF-BKO-VISAO-004 | Dados do membro em cada módulo | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-004/web-admin-app.md) | a fazer | pronta |  |
| 61 | RF-BKO-VISAO-005 | Revelar dado sensível com motivo | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-005/web-admin-app.md) | a fazer | pronta |  |
| 62 | RF-BKO-VISAO-006 | Linha do tempo da conta e da família | [spec](../visao-do-usuario-e-da-familia/RF-BKO-VISAO-006/web-admin-app.md) | a fazer | pronta |  |
