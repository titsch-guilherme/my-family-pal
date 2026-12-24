---
id: VAL-MOD-BKO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-24
---

# Validações — 05-backoffice

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 7 de 62 RFs; a revalidar: 0.

### `acesso-de-operadores`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-BKO-ACESSO-001 | Entrar com passkey | em andamento | 4/8 | E1 2026-12-24 `b14a633` Local (Vitest): passou | [RF-BKO-ACESSO-001.md](acesso-de-operadores/RF-BKO-ACESSO-001.md) |
| RF-BKO-ACESSO-002 | Primeiro acesso: cadastrar passkey e método de reserva | não iniciado | — | — | — |
| RF-BKO-ACESSO-003 | Um login para o frontend, a API e o MCP | em andamento | 4/8 | E1 2026-12-24 `dcda3a9` Local (Vitest): passou | [RF-BKO-ACESSO-003.md](acesso-de-operadores/RF-BKO-ACESSO-003.md) |
| RF-BKO-ACESSO-004 | Reautenticar antes de ação irreversível | em andamento | 4/8 | E1 2026-12-24 `dcda3a9` Local (Vitest): passou | [RF-BKO-ACESSO-004.md](acesso-de-operadores/RF-BKO-ACESSO-004.md) |
| RF-BKO-ACESSO-005 | Sessão com prazo e saída | em andamento | 7/10 | E3 2026-12-24 `be4516f` Local (Vitest e Chromium): passou | [RF-BKO-ACESSO-005.md](acesso-de-operadores/RF-BKO-ACESSO-005.md) |
| RF-BKO-ACESSO-006 | Gerir operadores | em andamento | 11/16 | E2 2026-12-24 `be4516f` Local (Vitest e Chromium): passou | [RF-BKO-ACESSO-006.md](acesso-de-operadores/RF-BKO-ACESSO-006.md) |
| RF-BKO-ACESSO-007 | Papel limita o que aparece e o que executa | em andamento | 5/5 | E1 2026-12-24 `be4516f` Local (Vitest e Chromium): passou | [RF-BKO-ACESSO-007.md](acesso-de-operadores/RF-BKO-ACESSO-007.md) |
| RF-BKO-ACESSO-008 | Recuperar o acesso quando perde a passkey | em andamento | 6/9 | E2 2026-12-24 `be4516f` Local (Vitest e Chromium): passou | [RF-BKO-ACESSO-008.md](acesso-de-operadores/RF-BKO-ACESSO-008.md) |

### `acesso-mcp-de-membros`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-BKO-MCPMEM-001 | Liberar o MCP para um membro | não iniciado | — | — | — |
| RF-BKO-MCPMEM-002 | Retirar o MCP de um membro | não iniciado | — | — | — |
| RF-BKO-MCPMEM-003 | Ver quem tem acesso ao MCP | não iniciado | — | — | — |

### `acoes-de-familia`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-BKO-ACAO-001 | Bloquear e desbloquear usuário | não iniciado | — | — | — |
| RF-BKO-ACAO-002 | Bloquear e desbloquear família | não iniciado | — | — | — |
| RF-BKO-ACAO-003 | Encerrar as sessões do usuário | não iniciado | — | — | — |
| RF-BKO-ACAO-004 | Cancelar convite pendente | não iniciado | — | — | — |
| RF-BKO-ACAO-005 | Promover adulto a administrador da família | não iniciado | — | — | — |
| RF-BKO-ACAO-006 | Remover membro da família | não iniciado | — | — | — |
| RF-BKO-ACAO-007 | Exportar os dados de um usuário a pedido do titular | não iniciado | — | — | — |
| RF-BKO-ACAO-008 | Excluir a conta a pedido do titular | não iniciado | — | — | — |
| RF-BKO-ACAO-009 | Confirmação de um clique, resultado e desfazer | não iniciado | — | — | — |

### `api-de-gestao`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-BKO-API-001 | Acessar a API com o login do operador | não iniciado | — | — | — |
| RF-BKO-API-002 | Consultar usuários, famílias e dados dos membros pela API | não iniciado | — | — | — |
| RF-BKO-API-003 | Gerir o cardápio de uma família pela API | não iniciado | — | — | — |
| RF-BKO-API-004 | Gerir as receitas de uma família pela API | não iniciado | — | — | — |
| RF-BKO-API-005 | Gerir alimentos, metas e restrições pela API | não iniciado | — | — | — |
| RF-BKO-API-006 | Executar as ações de família pela API | não iniciado | — | — | — |
| RF-BKO-API-007 | Contrato publicado e versionado | não iniciado | — | — | — |
| RF-BKO-API-008 | Erros, limites e repetição segura | não iniciado | — | — | — |
| RF-BKO-API-009 | Gerir treinos e objetivos de um membro pela API | não iniciado | — | — | — |

### `gestao-de-catalogo-base`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-BKO-CATBASE-001 | Consultar o catálogo base | não iniciado | — | — | — |
| RF-BKO-CATBASE-002 | Enviar um lote e ver a prévia | não iniciado | — | — | — |
| RF-BKO-CATBASE-003 | Aplicar o lote e acompanhar o processamento | não iniciado | — | — | — |
| RF-BKO-CATBASE-004 | Desativar, reativar e verificar itens em lote | não iniciado | — | — | — |
| RF-BKO-CATBASE-005 | Corrigir um item pela tela | não iniciado | — | — | — |
| RF-BKO-CATBASE-006 | Revisar sugestões de produtos das famílias | não iniciado | — | — | — |
| RF-BKO-CATBASE-007 | Desfazer um lote aplicado | não iniciado | — | — | — |
| RF-BKO-CATBASE-008 | Histórico do item e dos lotes | não iniciado | — | — | — |

### `servidor-mcp`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-BKO-MCP-001 | Conectar um cliente MCP com o login do operador | não iniciado | — | — | — |
| RF-BKO-MCP-002 | Toda operação do backoffice é uma ferramenta | não iniciado | — | — | — |
| RF-BKO-MCP-003 | Ferramentas conforme o papel | não iniciado | — | — | — |
| RF-BKO-MCP-004 | Confirmação em duas etapas para o que muda dados | não iniciado | — | — | — |
| RF-BKO-MCP-005 | Motivo e dado sensível pelo MCP | não iniciado | — | — | — |
| RF-BKO-MCP-006 | Lotes e resultados longos pelo MCP | não iniciado | — | — | — |
| RF-BKO-MCP-007 | Ver e desconectar clientes MCP | não iniciado | — | — | — |
| RF-BKO-MCP-008 | Erros e limites claros para o cliente | não iniciado | — | — | — |

### `trilha-de-auditoria`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-BKO-AUDIT-001 | Registrar leituras e ações de todos os canais | não iniciado | — | — | — |
| RF-BKO-AUDIT-002 | Consultar a trilha | não iniciado | — | — | — |
| RF-BKO-AUDIT-003 | Trilha imutável e com retenção definida | não iniciado | — | — | — |

### `uso-do-assistente`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-BKO-USOIA-001 | Ver os parâmetros de uso do assistente em vigor | não iniciado | — | — | — |
| RF-BKO-USOIA-002 | Alterar o teto mensal padrão por família | não iniciado | — | — | — |
| RF-BKO-USOIA-003 | Definir uma exceção de teto para uma família | não iniciado | — | — | — |
| RF-BKO-USOIA-004 | Alterar os limites por pedido do agente | não iniciado | — | — | — |
| RF-BKO-USOIA-005 | Ver o consumo do assistente por família | não iniciado | — | — | — |
| RF-BKO-USOIA-006 | Histórico das mudanças de parâmetro e volta ao valor anterior | não iniciado | — | — | — |
| RF-BKO-USOIA-007 | Pausar e retomar o assistente de uma pessoa ou de uma família | não iniciado | — | — | — |
| RF-BKO-USOIA-008 | Exigir confirmação a mais numa ferramenta do assistente | não iniciado | — | — | — |

### `visao-do-usuario-e-da-familia`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-BKO-VISAO-001 | Buscar usuário ou família | não iniciado | — | — | — |
| RF-BKO-VISAO-002 | Ficha do usuário | não iniciado | — | — | — |
| RF-BKO-VISAO-003 | Ficha da família | não iniciado | — | — | — |
| RF-BKO-VISAO-004 | Dados do membro em cada módulo | não iniciado | — | — | — |
| RF-BKO-VISAO-005 | Revelar dado sensível com motivo | não iniciado | — | — | — |
| RF-BKO-VISAO-006 | Linha do tempo da conta e da família | não iniciado | — | — | — |
