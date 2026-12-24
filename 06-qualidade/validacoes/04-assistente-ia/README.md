---
id: VAL-MOD-IA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-24
---

# Validações — 04-assistente-ia

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 26 de 60 RFs; a revalidar: 0.

### `acesso-por-mcp`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IA-MCP-001 | Só o membro liberado usa o MCP | não iniciado | — | — | — |
| RF-IA-MCP-002 | Conectar um cliente de IA com a conta do app | não iniciado | — | — | — |
| RF-IA-MCP-003 | Aviso e aceite antes de conectar | não iniciado | — | — | — |
| RF-IA-MCP-004 | As mesmas ferramentas do assistente, com as permissões da pessoa | não iniciado | — | — | — |
| RF-IA-MCP-005 | Prévia e confirmação, e ações que ficam só no app | não iniciado | — | — | — |
| RF-IA-MCP-006 | O que foi feito por MCP aparece em "Ações do assistente" | não iniciado | — | — | — |
| RF-IA-MCP-007 | Ver e desconectar os clientes conectados | não iniciado | — | — | — |
| RF-IA-MCP-008 | Erros, limites e conteúdo para o cliente | não iniciado | — | — | — |
| RF-IA-MCP-009 | Entrada de teste do MCP, só em dev | não iniciado | — | — | — |

### `acompanhamento-de-treino`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IA-TREINO-001 | Entrar e sair do modo treino | não iniciado | — | — | — |
| RF-IA-TREINO-002 | Painel do treino em andamento | não iniciado | — | — | — |
| RF-IA-TREINO-003 | Registrar a série por toque, por fala ou por texto | não iniciado | — | — | — |
| RF-IA-TREINO-004 | Descanso entre séries | não iniciado | — | — | — |
| RF-IA-TREINO-005 | Tirar dúvida do exercício | não iniciado | — | — | — |
| RF-IA-TREINO-006 | Andamento do treino e troca de exercício | não iniciado | — | — | — |
| RF-IA-TREINO-007 | Concluir ou descartar o treino | não iniciado | — | — | — |
| RF-IA-TREINO-008 | Modo treino sem conexão e retomada | não iniciado | — | — | — |

### `cardapio-por-pedido`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IA-CARDAPIO-001 | Gerar o cardápio da semana com pedidos | não iniciado | — | — | — |

### `catalogo-de-ferramentas`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IA-FERRAMENTAS-001 | Cobertura total das funcionalidades | não iniciado | — | — | — |
| RF-IA-FERRAMENTAS-002 | Ficha obrigatória de cada ferramenta | não iniciado | — | — | — |
| RF-IA-FERRAMENTAS-003 | Ferramentas espelham commands e queries | não iniciado | — | — | — |
| RF-IA-FERRAMENTAS-004 | Ferramentas visíveis conforme o papel do usuário | não iniciado | — | — | — |
| RF-IA-FERRAMENTAS-005 | Membro-alvo nas ferramentas | em andamento | 5/7 | E1 2026-12-24 `9989179` Local Linux (nuvem): Vitest (api-agente): passou | [RF-IA-FERRAMENTAS-005.md](catalogo-de-ferramentas/RF-IA-FERRAMENTAS-005.md) |
| RF-IA-FERRAMENTAS-006 | Catálogo atualizado junto com a capacidade | não iniciado | — | — | — |

### `confirmacoes-e-limites`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IA-LIMITES-001 | Agir com as capacidades do usuário autenticado | em andamento | 9/10 | E2 2026-12-23 `c75680a` Local (Vitest): passou | [RF-IA-LIMITES-001.md](confirmacoes-e-limites/RF-IA-LIMITES-001.md) |
| RF-IA-LIMITES-002 | Paridade com a interface | em andamento | 3/3 | E1 2026-12-24 `9989179` Local Linux (nuvem): Vitest (api-agente): passou | [RF-IA-LIMITES-002.md](confirmacoes-e-limites/RF-IA-LIMITES-002.md) |
| RF-IA-LIMITES-003 | Autorização final pelo serviço de destino | em andamento | 3/3 | E1 2026-12-23 `77b7a0d` Local (Vitest): passou | [RF-IA-LIMITES-003.md](confirmacoes-e-limites/RF-IA-LIMITES-003.md) |
| RF-IA-LIMITES-004 | Níveis de confirmação | em andamento | 18/21 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-LIMITES-004.md](confirmacoes-e-limites/RF-IA-LIMITES-004.md) |
| RF-IA-LIMITES-005 | Como a confirmação acontece | em andamento | 21/24 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-LIMITES-005.md](confirmacoes-e-limites/RF-IA-LIMITES-005.md) |
| RF-IA-LIMITES-006 | Ações em nome de dependente só pelo responsável | em andamento | 5/7 | E1 2026-12-24 `9989179` Local Linux (nuvem): Vitest (api-agente): passou | [RF-IA-LIMITES-006.md](confirmacoes-e-limites/RF-IA-LIMITES-006.md) |
| RF-IA-LIMITES-007 | Dados de outro adulto (sem restrição entre adultos) | em andamento | 3/3 | E1 2026-12-24 `9989179` Local Linux (nuvem): Vitest (api-agente): passou | [RF-IA-LIMITES-007.md](confirmacoes-e-limites/RF-IA-LIMITES-007.md) |
| RF-IA-LIMITES-008 | Auditoria das ações do assistente | em andamento | 6/6 | E1 2026-12-23 `71a74ad` Local (Vitest): passou | [RF-IA-LIMITES-008.md](confirmacoes-e-limites/RF-IA-LIMITES-008.md) |
| RF-IA-LIMITES-009 | Conteúdo não é instrução | não iniciado | — | — | — |
| RF-IA-LIMITES-010 | Permissões atuais a cada pedido | em andamento | 7/9 | E3 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-LIMITES-010.md](confirmacoes-e-limites/RF-IA-LIMITES-010.md) |
| RF-IA-LIMITES-011 | Pedidos em lote | em andamento | 11/13 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-LIMITES-011.md](confirmacoes-e-limites/RF-IA-LIMITES-011.md) |
| RF-IA-LIMITES-012 | Não revelar o que o usuário não pode ver | em andamento | 7/7 | E1 2026-12-23 `77b7a0d` Local (Vitest): passou | [RF-IA-LIMITES-012.md](confirmacoes-e-limites/RF-IA-LIMITES-012.md) |
| RF-IA-LIMITES-013 | Tela "Ações do assistente" | em andamento | 24/30 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-LIMITES-013.md](confirmacoes-e-limites/RF-IA-LIMITES-013.md) |
| RF-IA-LIMITES-014 | Limites em temas de saúde | em andamento | 11/12 | E1 2026-12-23 `71a74ad` Local (Vitest): passou | [RF-IA-LIMITES-014.md](confirmacoes-e-limites/RF-IA-LIMITES-014.md) |
| RF-IA-LIMITES-015 | Limite de tentativas por pedido | em andamento | 11/18 | E1 2026-12-23 `77b7a0d` Local (Vitest): passou | [RF-IA-LIMITES-015.md](confirmacoes-e-limites/RF-IA-LIMITES-015.md) |

### `conversacao`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IA-CONVERSA-001 | Acesso ao assistente | em andamento | 5/7 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-CONVERSA-001.md](conversacao/RF-IA-CONVERSA-001.md) |
| RF-IA-CONVERSA-002 | Pedido em linguagem natural | em andamento | 8/8 | E1 2026-12-23 `77b7a0d` Local (Vitest): passou | [RF-IA-CONVERSA-002.md](conversacao/RF-IA-CONVERSA-002.md) |
| RF-IA-CONVERSA-003 | O assistente sabe quem é o usuário | em andamento | 4/4 | E1 2026-12-23 `77b7a0d` Local (Vitest): passou | [RF-IA-CONVERSA-003.md](conversacao/RF-IA-CONVERSA-003.md) |
| RF-IA-CONVERSA-004 | Referência a membros por nome e desambiguação | não iniciado | — | — | — |
| RF-IA-CONVERSA-005 | Resultado da ação com cartão e atalho | em andamento | 4/6 | E1 2026-12-24 `9989179` Local Linux (nuvem): Vitest (api-agente): passou | [RF-IA-CONVERSA-005.md](conversacao/RF-IA-CONVERSA-005.md) |
| RF-IA-CONVERSA-006 | Sugestões iniciais conforme permissões | em andamento | 11/15 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-CONVERSA-006.md](conversacao/RF-IA-CONVERSA-006.md) |
| RF-IA-CONVERSA-007 | Pedido fora do que o app faz ou não permitido | não iniciado | — | — | — |
| RF-IA-CONVERSA-008 | Falha ao executar | em andamento | 10/11 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-CONVERSA-008.md](conversacao/RF-IA-CONVERSA-008.md) |
| RF-IA-CONVERSA-009 | Histórico de conversas | em andamento | 21/28 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-CONVERSA-009.md](conversacao/RF-IA-CONVERSA-009.md) |
| RF-IA-CONVERSA-010 | Ações que dependem do dispositivo | não iniciado | — | — | — |
| RF-IA-CONVERSA-011 | Resposta em tempo real, com opção de parar | em andamento | 20/26 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-CONVERSA-011.md](conversacao/RF-IA-CONVERSA-011.md) |
| RF-IA-CONVERSA-012 | Limite de uso atingido e assistente indisponível | em andamento | 17/22 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-CONVERSA-012.md](conversacao/RF-IA-CONVERSA-012.md) |
| RF-IA-CONVERSA-013 | Sem conexão | em andamento | 9/12 | E2 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-CONVERSA-013.md](conversacao/RF-IA-CONVERSA-013.md) |
| RF-IA-CONVERSA-014 | Foto na conversa | não iniciado | — | — | — |
| RF-IA-CONVERSA-015 | Ditado por voz | não iniciado | — | — | — |
| RF-IA-CONVERSA-016 | Cartões de visualização | não iniciado | — | — | — |
| RF-IA-CONVERSA-017 | Avaliar a resposta | não iniciado | — | — | — |
| RF-IA-CONVERSA-018 | Assistente pausado pela equipe | em andamento | 8/17 | E1 2026-12-24 `88ec04b` Local Linux (nuvem): Vitest (web-app: assistant 65) e capturas no Chromium: passou | [RF-IA-CONVERSA-018.md](conversacao/RF-IA-CONVERSA-018.md) |

### `planos-de-treino`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IA-PLANOS-001 | Sugerir e montar um plano de treino | não iniciado | — | — | — |

### `receita-por-foto-ou-texto`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IA-RECEITA-001 | Criar uma receita a partir de foto ou de texto | não iniciado | — | — | — |

### `registro-alimentar`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IA-REGISTRO-001 | Registrar uma refeição a partir de uma descrição livre | não iniciado | — | — | — |
