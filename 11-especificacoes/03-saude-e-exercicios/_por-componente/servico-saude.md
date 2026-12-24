---
id: ESP-FILA-SAU-SAU
status: gerado
afeta: [servico-saude]
atualizado: 2026-12-24
---

# Fila de `servico-saude` — 03-saude-e-exercicios

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `servico-saude` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> servico-saude "em implementação" --responsavel <quem>`) e siga a spec.

## Pré-requisitos

- Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README.

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-SAU-EXERCICIO-001 | Buscar e filtrar exercícios da biblioteca | [spec](../exercicios/RF-SAU-EXERCICIO-001/servico-saude.md) | a atualizar | pronta |  |
| 2 | RF-SAU-EXERCICIO-002 | Ver exercício | [spec](../exercicios/RF-SAU-EXERCICIO-002/servico-saude.md) | a atualizar | pronta |  |
| 3 | RF-SAU-EXERCICIO-003 | Criar exercício personalizado da família | [spec](../exercicios/RF-SAU-EXERCICIO-003/servico-saude.md) | a atualizar | pronta |  |
| 4 | RF-SAU-EXERCICIO-004 | Editar e excluir exercício personalizado | [spec](../exercicios/RF-SAU-EXERCICIO-004/servico-saude.md) | implementada | pronta |  |
| 5 | RF-SAU-EXERCICIO-005 | Ver o histórico do exercício de um membro (cargas, 1RM estimado, gráfico) | [spec](../exercicios/RF-SAU-EXERCICIO-005/servico-saude.md) | a atualizar | pronta |  |
| 6 | RF-SAU-EXERCICIO-006 | Recordes pessoais por exercício | [spec](../exercicios/RF-SAU-EXERCICIO-006/servico-saude.md) | a atualizar | pronta |  |
| 7 | RF-SAU-TREINO-001 | Listar os treinos do membro | [spec](../treinos/RF-SAU-TREINO-001/servico-saude.md) | a atualizar | pronta |  |
| 8 | RF-SAU-TREINO-002 | Ver treino | [spec](../treinos/RF-SAU-TREINO-002/servico-saude.md) | a atualizar | pronta |  |
| 9 | RF-SAU-TREINO-003 | Criar treino | [spec](../treinos/RF-SAU-TREINO-003/servico-saude.md) | a atualizar | pronta |  |
| 10 | RF-SAU-TREINO-004 | Editar treino | [spec](../treinos/RF-SAU-TREINO-004/servico-saude.md) | a atualizar | pronta |  |
| 11 | RF-SAU-TREINO-005 | Excluir treino | [spec](../treinos/RF-SAU-TREINO-005/servico-saude.md) | implementada | pronta |  |
| 12 | RF-SAU-TREINO-006 | Plano semanal de treinos | [spec](../treinos/RF-SAU-TREINO-006/servico-saude.md) | a atualizar | pronta |  |
| 13 | RF-SAU-TREINO-007 | Registrar sessão de treino realizada | [spec](../treinos/RF-SAU-TREINO-007/servico-saude.md) | a atualizar | pronta |  |
| 14 | RF-SAU-TREINO-008 | Gerenciar os treinos de um dependente | [spec](../treinos/RF-SAU-TREINO-008/servico-saude.md) | a atualizar | pronta |  |
| 15 | RF-SAU-TREINO-009 | Adulto vê e edita os treinos de outro adulto (sem delegação) | [spec](../treinos/RF-SAU-TREINO-009/servico-saude.md) | implementada | pronta |  |
| 16 | RF-SAU-TREINO-010 | Plano de treino por estrutura (ciclo com folgas) | [spec](../treinos/RF-SAU-TREINO-010/servico-saude.md) | implementada | pronta |  |
| 17 | RF-SAU-TREINO-011 | Alvo por série (repetições e carga diferentes em cada série) | [spec](../treinos/RF-SAU-TREINO-011/servico-saude.md) | a atualizar | pronta |  |
| 18 | RF-SAU-TREINO-012 | Reordenar exercícios do treino | [spec](../treinos/RF-SAU-TREINO-012/servico-saude.md) | a atualizar | pronta |  |
| 19 | RF-SAU-TREINO-013 | Agrupar exercícios em superset | [spec](../treinos/RF-SAU-TREINO-013/servico-saude.md) | a atualizar | pronta |  |
| 20 | RF-SAU-TREINO-014 | Trocar um exercício do treino por outro equivalente | [spec](../treinos/RF-SAU-TREINO-014/servico-saude.md) | a atualizar | pronta |  |
| 21 | RF-SAU-TREINO-015 | Descanso por exercício e duração estimada do treino | [spec](../treinos/RF-SAU-TREINO-015/servico-saude.md) | a atualizar | pronta |  |
| 22 | RF-SAU-TREINO-016 | Copiar treino ou plano para outro membro da família | [spec](../treinos/RF-SAU-TREINO-016/servico-saude.md) | implementada | pronta |  |
| 23 | RF-SAU-TREINO-017 | Tirar um treino do plano de treino | [spec](../treinos/RF-SAU-TREINO-017/servico-saude.md) | implementada | pronta |  |
| 24 | RF-SAU-TREINO-018 | Planos de treino da família: arquivar, escolher e excluir | [spec](../treinos/RF-SAU-TREINO-018/servico-saude.md) | a atualizar | pronta |  |
| 25 | RF-SAU-TREINO-019 | Padrões de série do membro | [spec](../treinos/RF-SAU-TREINO-019/servico-saude.md) | a fazer | pronta |  |
| 26 | RF-SAU-EXECUCAO-001 | Iniciar sessão guiada | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-001/servico-saude.md) | a atualizar | pronta |  |
| 27 | RF-SAU-EXECUCAO-002 | Registrar série | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-002/servico-saude.md) | a atualizar | pronta |  |
| 28 | RF-SAU-EXECUCAO-003 | Ajustar séries durante a sessão | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-003/servico-saude.md) | a atualizar | pronta |  |
| 29 | RF-SAU-EXECUCAO-004 | Timer de descanso | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-004/servico-saude.md) | a atualizar | pronta |  |
| 30 | RF-SAU-EXECUCAO-005 | Navegar, trocar, adicionar e pular exercícios durante a sessão | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-005/servico-saude.md) | a atualizar | pronta |  |
| 31 | RF-SAU-EXECUCAO-006 | Anotações da sessão | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-006/servico-saude.md) | a atualizar | pronta |  |
| 32 | RF-SAU-EXECUCAO-007 | Resumo do treino concluído | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-007/servico-saude.md) | a atualizar | pronta |  |
| 33 | RF-SAU-EXECUCAO-008 | Salvar ou descartar a sessão e atualizar o treino | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-008/servico-saude.md) | a atualizar | pronta |  |
| 34 | RF-SAU-EXECUCAO-009 | Retomar sessão interrompida | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-009/servico-saude.md) | a atualizar | pronta |  |
| 35 | RF-SAU-EXECUCAO-010 | Sessão guiada de um dependente | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-010/servico-saude.md) | a atualizar | pronta |  |
| 36 | RF-SAU-EXECUCAO-011 | Pausar e retomar o treino | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-011/servico-saude.md) | a fazer | pronta |  |
| 37 | RF-SAU-EXECUCAO-016 | Marcar a série por tempo com cronômetro ou contagem regressiva | [spec](../execucao-de-treino/RF-SAU-EXECUCAO-016/servico-saude.md) | a fazer | pronta |  |
| 38 | RF-SAU-OBJETIVO-001 | Listar e ver os objetivos do membro | [spec](../objetivos/RF-SAU-OBJETIVO-001/servico-saude.md) | a atualizar | pronta |  |
| 39 | RF-SAU-OBJETIVO-002 | Criar objetivo | [spec](../objetivos/RF-SAU-OBJETIVO-002/servico-saude.md) | implementada | pronta |  |
| 40 | RF-SAU-OBJETIVO-003 | Ver andamento do objetivo | [spec](../objetivos/RF-SAU-OBJETIVO-003/servico-saude.md) | a atualizar | pronta |  |
| 41 | RF-SAU-OBJETIVO-004 | Editar objetivo | [spec](../objetivos/RF-SAU-OBJETIVO-004/servico-saude.md) | implementada | pronta |  |
| 42 | RF-SAU-OBJETIVO-005 | Concluir e arquivar objetivo | [spec](../objetivos/RF-SAU-OBJETIVO-005/servico-saude.md) | implementada | pronta |  |
| 43 | RF-SAU-OBJETIVO-006 | Excluir objetivo | [spec](../objetivos/RF-SAU-OBJETIVO-006/servico-saude.md) | implementada | pronta |  |
| 44 | RF-SAU-OBJETIVO-007 | Gerenciar os objetivos de um dependente | [spec](../objetivos/RF-SAU-OBJETIVO-007/servico-saude.md) | a atualizar | pronta |  |
| 45 | RF-SAU-PROGRESSO-001 | Registrar progresso em um objetivo | [spec](../progresso/RF-SAU-PROGRESSO-001/servico-saude.md) | a atualizar | pronta |  |
| 46 | RF-SAU-PROGRESSO-002 | Ver histórico e gráfico de progresso | [spec](../progresso/RF-SAU-PROGRESSO-002/servico-saude.md) | a atualizar | pronta |  |
| 47 | RF-SAU-PROGRESSO-003 | Editar registro | [spec](../progresso/RF-SAU-PROGRESSO-003/servico-saude.md) | implementada | pronta |  |
| 48 | RF-SAU-PROGRESSO-004 | Excluir registro | [spec](../progresso/RF-SAU-PROGRESSO-004/servico-saude.md) | implementada | pronta |  |
| 49 | RF-SAU-PROGRESSO-005 | Registrar medida sem objetivo | [spec](../progresso/RF-SAU-PROGRESSO-005/servico-saude.md) | implementada | pronta |  |
| 50 | RF-SAU-PROGRESSO-006 | Registrar progresso de um dependente e do próprio dependente com conta | [spec](../progresso/RF-SAU-PROGRESSO-006/servico-saude.md) | implementada | pronta |  |
| 51 | RF-SAU-PROGRESSO-007 | Registrar uma avaliação corporal (várias medidas na mesma data; 3 ou 7 dobras, circunferências) | [spec](../progresso/RF-SAU-PROGRESSO-007/servico-saude.md) | a atualizar | pronta |  |
| 52 | RF-SAU-PROGRESSO-008 | Gordura corporal estimada pelas dobras | [spec](../progresso/RF-SAU-PROGRESSO-008/servico-saude.md) | a atualizar | pronta |  |
