---
id: REV-BKO-2026-12-13-r01
status: registrado
deriva_de: [10-revisoes-de-requisitos/05-backoffice/revisoes/2026-12-13-r01/decisoes.json]
afeta: [01-requisitos-funcionais/05-backoffice]
atualizado: 2026-12-13
---

# Rodada 2026-12-13-r01 — 05-backoffice

Revisor: **Guilherme** · exportado em 2026-12-13T18:15:08.000Z · registrado em 2026-12-13T13:16:03

Resultado: **82 aprovados**, **0 rejeitados (retrabalho)**, 0 sem decisão, de 82 itens.

> Aprovação da rodada inteira dada pelo responsável na thread do projeto em 2026-12-13 18:15 UTC, mensagem "aprovado" (cmsg_01BhvHafZXCXoX3zaoHyXggySDEyfDrTwkKZ5gL1PnTezH). Arquivo montado pelo agente a partir do itens.json, todos os itens pendentes como aprovados; perguntas em aberto aprovadas aceitam a sugestão registrada.

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-BKO | 05-backoffice | — |
| Pergunta em aberto | BKO-P-14 | O operador vê dados de saúde (metas, restrições, diário, treinos, objetivos, progresso) e dados de dependentes? | — |
| Pergunta em aberto | BKO-P-15 | Quando a equipe altera dados da família (cardápio, receitas, metas), a família fica sabendo? | — |
| Pergunta em aberto | BKO-P-16 | "SSO" é login próprio no pool do backoffice ou federação com o Google Workspace? | — |
| Pergunta em aberto | BKO-P-17 | A API aceita contas de serviço (máquina a máquina, sem pessoa)? | — |
| Pergunta em aberto | BKO-P-18 | Quais papéis existem na v1? | — |
| Pergunta em aberto | BKO-P-19 | Monitoramento do assistente e dashboard de custos saem da v1? | — |
| Pergunta em aberto | BKO-P-20 | Quais clientes MCP podem se conectar? | — |
| Pergunta em aberto | BKO-P-21 | Como funciona um lote: tamanho e aprovação? | — |
| Pergunta em aberto | BKO-P-22 | O que é "um clique" nas ações de família? | — |
| Pergunta em aberto | BKO-P-23 | O que o usuário bloqueado vê no app da família? | — |
| Pergunta em aberto | BKO-P-24 | O painel de monitoramento do assistente com os 16 sinais (`SIN-IA-01` a `-16`) entra na v1? | — |
| Pergunta em aberto | BKO-P-25 | Como o teto do assistente é configurado: unidade, faixa, quem altera e exceção por família? | — |
| Requisito | RF-BKO-ACESSO-001 | Entrar com passkey | — |
| Requisito | RF-BKO-ACESSO-002 | Primeiro acesso: cadastrar passkey e método de reserva | — |
| Requisito | RF-BKO-ACESSO-003 | Um login para o frontend, a API e o MCP | — |
| Requisito | RF-BKO-ACESSO-004 | Reautenticar antes de ação irreversível | — |
| Requisito | RF-BKO-ACESSO-005 | Sessão com prazo e saída | — |
| Requisito | RF-BKO-ACESSO-006 | Gerir operadores | — |
| Requisito | RF-BKO-ACESSO-007 | Papel limita o que aparece e o que executa | — |
| Requisito | RF-BKO-ACESSO-008 | Recuperar o acesso quando perde a passkey | — |
| Capacidade | CAP-BKO-ACESSO | acesso-de-operadores | — |
| Requisito | RF-BKO-ACAO-001 | Bloquear e desbloquear usuário | — |
| Requisito | RF-BKO-ACAO-002 | Bloquear e desbloquear família | — |
| Requisito | RF-BKO-ACAO-003 | Encerrar as sessões do usuário | — |
| Requisito | RF-BKO-ACAO-004 | Cancelar convite pendente | — |
| Requisito | RF-BKO-ACAO-005 | Promover adulto a administrador da família | — |
| Requisito | RF-BKO-ACAO-006 | Remover membro da família | — |
| Requisito | RF-BKO-ACAO-007 | Exportar os dados de um usuário a pedido do titular | — |
| Requisito | RF-BKO-ACAO-008 | Excluir a conta a pedido do titular | — |
| Requisito | RF-BKO-ACAO-009 | Confirmação de um clique, resultado e desfazer | — |
| Capacidade | CAP-BKO-ACAO | acoes-de-familia | — |
| Requisito | RF-BKO-API-001 | Acessar a API com o login do operador | — |
| Requisito | RF-BKO-API-002 | Consultar usuários, famílias e dados dos membros pela API | — |
| Requisito | RF-BKO-API-003 | Gerir o cardápio de uma família pela API | — |
| Requisito | RF-BKO-API-004 | Gerir as receitas de uma família pela API | — |
| Requisito | RF-BKO-API-005 | Gerir alimentos, metas e restrições pela API | — |
| Requisito | RF-BKO-API-006 | Executar as ações de família pela API | — |
| Requisito | RF-BKO-API-007 | Contrato publicado e versionado | — |
| Requisito | RF-BKO-API-008 | Erros, limites e repetição segura | — |
| Requisito | RF-BKO-API-009 | Gerir treinos e objetivos de um membro pela API | — |
| Capacidade | CAP-BKO-API | api-de-gestao | — |
| Requisito | RF-BKO-CATBASE-001 | Consultar o catálogo base | — |
| Requisito | RF-BKO-CATBASE-002 | Enviar um lote e ver a prévia | — |
| Requisito | RF-BKO-CATBASE-003 | Aplicar o lote e acompanhar o processamento | — |
| Requisito | RF-BKO-CATBASE-004 | Desativar, reativar e verificar itens em lote | — |
| Requisito | RF-BKO-CATBASE-005 | Corrigir um item pela tela | — |
| Requisito | RF-BKO-CATBASE-006 | Revisar sugestões de produtos das famílias | — |
| Requisito | RF-BKO-CATBASE-007 | Desfazer um lote aplicado | — |
| Requisito | RF-BKO-CATBASE-008 | Histórico do item e dos lotes | — |
| Capacidade | CAP-BKO-CATBASE | gestao-de-catalogo-base | — |
| Requisito | RF-BKO-MCP-001 | Conectar um cliente MCP com o login do operador | — |
| Requisito | RF-BKO-MCP-002 | Toda operação do backoffice é uma ferramenta | — |
| Requisito | RF-BKO-MCP-003 | Ferramentas conforme o papel | — |
| Requisito | RF-BKO-MCP-004 | Confirmação em duas etapas para o que muda dados | — |
| Requisito | RF-BKO-MCP-005 | Motivo e dado sensível pelo MCP | — |
| Requisito | RF-BKO-MCP-006 | Lotes e resultados longos pelo MCP | — |
| Requisito | RF-BKO-MCP-007 | Ver e desconectar clientes MCP | — |
| Requisito | RF-BKO-MCP-008 | Erros e limites claros para o cliente | — |
| Capacidade | CAP-BKO-MCP | servidor-mcp | — |
| Requisito | RF-BKO-AUDIT-001 | Registrar leituras e ações de todos os canais | — |
| Requisito | RF-BKO-AUDIT-002 | Consultar a trilha | — |
| Requisito | RF-BKO-AUDIT-003 | Trilha imutável e com retenção definida | — |
| Capacidade | CAP-BKO-AUDIT | trilha-de-auditoria | — |
| Requisito | RF-BKO-USOIA-001 | Ver os parâmetros de uso do assistente em vigor | — |
| Requisito | RF-BKO-USOIA-002 | Alterar o teto mensal padrão por família | — |
| Requisito | RF-BKO-USOIA-003 | Definir uma exceção de teto para uma família | — |
| Requisito | RF-BKO-USOIA-004 | Alterar os limites por pedido do agente | — |
| Requisito | RF-BKO-USOIA-005 | Ver o consumo do assistente por família | — |
| Requisito | RF-BKO-USOIA-006 | Histórico das mudanças de parâmetro e volta ao valor anterior | — |
| Capacidade | CAP-BKO-USOIA | uso-do-assistente | — |
| Requisito | RF-BKO-VISAO-001 | Buscar usuário ou família | — |
| Requisito | RF-BKO-VISAO-002 | Ficha do usuário | — |
| Requisito | RF-BKO-VISAO-003 | Ficha da família | — |
| Requisito | RF-BKO-VISAO-004 | Dados do membro em cada módulo | — |
| Requisito | RF-BKO-VISAO-005 | Revelar dado sensível com motivo | — |
| Requisito | RF-BKO-VISAO-006 | Linha do tempo da conta e da família | — |
| Capacidade | CAP-BKO-VISAO | visao-do-usuario-e-da-familia | — |
| Artefato | ART-DADOS-EXEMPLO | Dados de exemplo canônicos | — |
| ADR | ADR-0060 | Identidade dos operadores: pool do backoffice com SSO entre canais, passkey preferida e MFA obrigatório | — |
| ADR | ADR-0061 | API de gestão: contrato administrativo único, espelho dos comandos do app e lotes assíncronos | — |
| ADR | ADR-0062 | Servidor MCP do backoffice: componente próprio, recurso OAuth do pool do backoffice e ferramentas geradas do contrato administrativo | — |

