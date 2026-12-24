---
id: ESP-FILA-AGENTE-IA
status: gerado
afeta: [api-agente]
atualizado: 2026-12-24
---

# Fila de `api-agente` — 04-assistente-ia

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `api-agente` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> api-agente "em implementação" --responsavel <quem>`) e siga a spec.

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-IA-MCP-006 | O que foi feito por MCP aparece em "Ações do assistente" | [spec](../acesso-por-mcp/RF-IA-MCP-006/api-agente.md) | a fazer | pronta |  |
| 2 | RF-IA-TREINO-001 | Entrar e sair do modo treino | [spec](../acompanhamento-de-treino/RF-IA-TREINO-001/api-agente.md) | a fazer | pronta |  |
| 3 | RF-IA-TREINO-002 | Painel do treino em andamento | [spec](../acompanhamento-de-treino/RF-IA-TREINO-002/api-agente.md) | a fazer | pronta |  |
| 4 | RF-IA-TREINO-003 | Registrar a série por toque, por fala ou por texto | [spec](../acompanhamento-de-treino/RF-IA-TREINO-003/api-agente.md) | a fazer | pronta |  |
| 5 | RF-IA-TREINO-004 | Descanso entre séries | [spec](../acompanhamento-de-treino/RF-IA-TREINO-004/api-agente.md) | a fazer | pronta |  |
| 6 | RF-IA-TREINO-005 | Tirar dúvida do exercício | [spec](../acompanhamento-de-treino/RF-IA-TREINO-005/api-agente.md) | a fazer | pronta |  |
| 7 | RF-IA-TREINO-006 | Andamento do treino e troca de exercício | [spec](../acompanhamento-de-treino/RF-IA-TREINO-006/api-agente.md) | a fazer | pronta |  |
| 8 | RF-IA-TREINO-007 | Concluir ou descartar o treino | [spec](../acompanhamento-de-treino/RF-IA-TREINO-007/api-agente.md) | a fazer | pronta |  |
| 9 | RF-IA-TREINO-008 | Modo treino sem conexão e retomada | [spec](../acompanhamento-de-treino/RF-IA-TREINO-008/api-agente.md) | a fazer | pronta |  |
| 10 | RF-IA-CARDAPIO-001 | Gerar o cardápio da semana com pedidos | [spec](../cardapio-por-pedido/RF-IA-CARDAPIO-001/api-agente.md) | a fazer | pronta |  |
| 11 | RF-IA-FERRAMENTAS-001 | Cobertura total das funcionalidades | [spec](../catalogo-de-ferramentas/RF-IA-FERRAMENTAS-001/api-agente.md) | a fazer | pronta |  |
| 12 | RF-IA-FERRAMENTAS-002 | Ficha obrigatória de cada ferramenta | [spec](../catalogo-de-ferramentas/RF-IA-FERRAMENTAS-002/api-agente.md) | a fazer | pronta |  |
| 13 | RF-IA-FERRAMENTAS-003 | Ferramentas espelham commands e queries | [spec](../catalogo-de-ferramentas/RF-IA-FERRAMENTAS-003/api-agente.md) | a fazer | pronta |  |
| 14 | RF-IA-FERRAMENTAS-004 | Ferramentas visíveis conforme o papel do usuário | [spec](../catalogo-de-ferramentas/RF-IA-FERRAMENTAS-004/api-agente.md) | a fazer | pronta |  |
| 15 | RF-IA-FERRAMENTAS-005 | Membro-alvo nas ferramentas | [spec](../catalogo-de-ferramentas/RF-IA-FERRAMENTAS-005/api-agente.md) | em implementação | pronta |  |
| 16 | RF-IA-LIMITES-001 | Agir com as capacidades do usuário autenticado | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-001/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 17 | RF-IA-LIMITES-002 | Paridade com a interface | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-002/api-agente.md) | em implementação | pronta |  |
| 18 | RF-IA-LIMITES-003 | Autorização final pelo serviço de destino | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-003/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 19 | RF-IA-LIMITES-004 | Níveis de confirmação | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-004/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 20 | RF-IA-LIMITES-005 | Como a confirmação acontece | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-005/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 21 | RF-IA-LIMITES-006 | Ações em nome de dependente só pelo responsável | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-006/api-agente.md) | em implementação | pronta |  |
| 22 | RF-IA-LIMITES-007 | Dados de outro adulto (sem restrição entre adultos) | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-007/api-agente.md) | em implementação | pronta |  |
| 23 | RF-IA-LIMITES-008 | Auditoria das ações do assistente | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-008/api-agente.md) | em implementação | pronta |  |
| 24 | RF-IA-LIMITES-009 | Conteúdo não é instrução | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-009/api-agente.md) | a fazer | pronta |  |
| 25 | RF-IA-LIMITES-010 | Permissões atuais a cada pedido | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-010/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 26 | RF-IA-LIMITES-011 | Pedidos em lote | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-011/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 27 | RF-IA-LIMITES-012 | Não revelar o que o usuário não pode ver | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-012/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 28 | RF-IA-LIMITES-013 | Tela "Ações do assistente" | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-013/api-agente.md) | em implementação | pronta |  |
| 29 | RF-IA-LIMITES-014 | Limites em temas de saúde | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-014/api-agente.md) | em implementação | pronta |  |
| 30 | RF-IA-LIMITES-015 | Limite de tentativas por pedido | [spec](../confirmacoes-e-limites/RF-IA-LIMITES-015/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 31 | RF-IA-CONVERSA-001 | Acesso ao assistente | [spec](../conversacao/RF-IA-CONVERSA-001/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 32 | RF-IA-CONVERSA-002 | Pedido em linguagem natural | [spec](../conversacao/RF-IA-CONVERSA-002/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 33 | RF-IA-CONVERSA-003 | O assistente sabe quem é o usuário | [spec](../conversacao/RF-IA-CONVERSA-003/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 34 | RF-IA-CONVERSA-004 | Referência a membros por nome e desambiguação | [spec](../conversacao/RF-IA-CONVERSA-004/api-agente.md) | a fazer | pronta |  |
| 35 | RF-IA-CONVERSA-005 | Resultado da ação com cartão e atalho | [spec](../conversacao/RF-IA-CONVERSA-005/api-agente.md) | em implementação | pronta |  |
| 36 | RF-IA-CONVERSA-006 | Sugestões iniciais conforme permissões | [spec](../conversacao/RF-IA-CONVERSA-006/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 37 | RF-IA-CONVERSA-007 | Pedido fora do que o app faz ou não permitido | [spec](../conversacao/RF-IA-CONVERSA-007/api-agente.md) | a fazer | pronta |  |
| 38 | RF-IA-CONVERSA-008 | Falha ao executar | [spec](../conversacao/RF-IA-CONVERSA-008/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 39 | RF-IA-CONVERSA-009 | Histórico de conversas | [spec](../conversacao/RF-IA-CONVERSA-009/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 40 | RF-IA-CONVERSA-010 | Ações que dependem do dispositivo | [spec](../conversacao/RF-IA-CONVERSA-010/api-agente.md) | a fazer | pronta |  |
| 41 | RF-IA-CONVERSA-011 | Resposta em tempo real, com opção de parar | [spec](../conversacao/RF-IA-CONVERSA-011/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 42 | RF-IA-CONVERSA-012 | Limite de uso atingido e assistente indisponível | [spec](../conversacao/RF-IA-CONVERSA-012/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 43 | RF-IA-CONVERSA-013 | Sem conexão | [spec](../conversacao/RF-IA-CONVERSA-013/api-agente.md) | em implementação | pronta | Implementar o módulo do assistente |
| 44 | RF-IA-CONVERSA-014 | Foto na conversa | [spec](../conversacao/RF-IA-CONVERSA-014/api-agente.md) | a fazer | pronta |  |
| 45 | RF-IA-CONVERSA-015 | Ditado por voz | [spec](../conversacao/RF-IA-CONVERSA-015/api-agente.md) | a fazer | pronta |  |
| 46 | RF-IA-CONVERSA-016 | Cartões de visualização | [spec](../conversacao/RF-IA-CONVERSA-016/api-agente.md) | a fazer | pronta |  |
| 47 | RF-IA-CONVERSA-017 | Avaliar a resposta | [spec](../conversacao/RF-IA-CONVERSA-017/api-agente.md) | a fazer | pronta |  |
| 48 | RF-IA-CONVERSA-018 | Assistente pausado pela equipe | [spec](../conversacao/RF-IA-CONVERSA-018/api-agente.md) | a fazer | pronta |  |
| 49 | RF-IA-PLANOS-001 | Sugerir e montar um plano de treino | [spec](../planos-de-treino/RF-IA-PLANOS-001/api-agente.md) | a fazer | pronta |  |
| 50 | RF-IA-RECEITA-001 | Criar uma receita a partir de foto ou de texto | [spec](../receita-por-foto-ou-texto/RF-IA-RECEITA-001/api-agente.md) | a fazer | pronta |  |
| 51 | RF-IA-REGISTRO-001 | Registrar uma refeição a partir de uma descrição livre | [spec](../registro-alimentar/RF-IA-REGISTRO-001/api-agente.md) | a fazer | pronta |  |
