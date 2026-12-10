---
id: REV-SAU-2026-12-09-r02
status: registrado
deriva_de: [10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-09-r02/decisoes.json]
afeta: [01-requisitos-funcionais/03-saude-e-exercicios]
atualizado: 2026-12-10
---

# Rodada 2026-12-09-r02 — 03-saude-e-exercicios

Revisor: **Guilherme** · exportado em 2026-12-10T01:12:23.187Z · registrado em 2026-12-10T01:14:07

Resultado: **65 aprovados**, **2 rejeitados (retrabalho)**, 0 sem decisão, de 67 itens.

> Itens deixados em branco na página foram aprovados por instrução do responsável no thread do projeto (2026-12-10): "considere todos os items em branco como aprovados, apenas esses pontos para melhorar".

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-SAU | 03-saude-e-exercicios | nos usecases de progresso refinar a definição de medida, quais medidas são essas? quais as opcoes de medida serao oferecidas, 3 dobras, 7 dobras, circunferencias(quais delas) etc. |
| ADR | ADR-0039 | Execução em segundo plano nos apps: o timer não roda em segundo plano, o aviso é agendado | 1 e 2 Para iOS vamos usar o Live Activity, no android use um work manager promovido para foreground e use a notificação fixa na barra do usuário para replicar o comportamento do live activity Deixe o web-app fora desse requisito, para execução em segundo plano só os apps mobile atendem |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Requisito | RF-SAU-EXECUCAO-001 | Iniciar sessão guiada | — |
| ADR | ADR-0038 | Armazenamento local nos apps: o que fica no aparelho, onde e por quanto tempo | — |
| Requisito | RF-SAU-EXECUCAO-002 | Registrar série | — |
| Requisito | RF-SAU-EXECUCAO-003 | Ajustar séries durante a sessão | — |
| Requisito | RF-SAU-EXECUCAO-004 | Timer de descanso | — |
| Requisito | RF-SAU-EXECUCAO-005 | Navegar, trocar, adicionar e pular exercícios durante a sessão | — |
| Requisito | RF-SAU-EXECUCAO-006 | Anotações da sessão | — |
| Requisito | RF-SAU-EXECUCAO-007 | Resumo do treino concluído | — |
| Requisito | RF-SAU-EXECUCAO-008 | Salvar ou descartar a sessão e atualizar o treino | — |
| Requisito | RF-SAU-EXECUCAO-009 | Retomar sessão interrompida | — |
| Requisito | RF-SAU-EXECUCAO-010 | Sessão guiada de um dependente | — |
| Capacidade | CAP-SAU-EXECUCAO | execucao-de-treino | — |
| Requisito | RF-SAU-EXERCICIO-001 | Buscar e filtrar exercícios da biblioteca | — |
| Requisito | RF-SAU-EXERCICIO-002 | Ver exercício | — |
| Requisito | RF-SAU-EXERCICIO-003 | Criar exercício personalizado da família | — |
| Requisito | RF-SAU-EXERCICIO-004 | Editar e excluir exercício personalizado | — |
| Requisito | RF-SAU-EXERCICIO-005 | Ver o histórico do exercício de um membro (cargas, 1RM estimado, gráfico) | — |
| Requisito | RF-SAU-EXERCICIO-006 | Recordes pessoais por exercício | — |
| Capacidade | CAP-SAU-EXERCICIO | exercicios | — |
| Requisito | RF-SAU-OBJETIVO-001 | Listar e ver os objetivos do membro | — |
| Requisito | RF-SAU-OBJETIVO-002 | Criar objetivo | — |
| Requisito | RF-SAU-OBJETIVO-003 | Ver andamento do objetivo | — |
| Requisito | RF-SAU-OBJETIVO-004 | Editar objetivo | — |
| Requisito | RF-SAU-OBJETIVO-005 | Concluir e arquivar objetivo | — |
| Requisito | RF-SAU-OBJETIVO-006 | Excluir objetivo | — |
| Requisito | RF-SAU-OBJETIVO-007 | Gerenciar os objetivos de um dependente | — |
| Capacidade | CAP-SAU-OBJETIVO | objetivos | — |
| Requisito | RF-SAU-PROGRESSO-001 | Registrar progresso em um objetivo | — |
| Requisito | RF-SAU-PROGRESSO-002 | Ver histórico e gráfico de progresso | — |
| Requisito | RF-SAU-PROGRESSO-003 | Editar registro | — |
| Requisito | RF-SAU-PROGRESSO-004 | Excluir registro | — |
| Requisito | RF-SAU-PROGRESSO-005 | Registrar medida sem objetivo | — |
| Requisito | RF-SAU-PROGRESSO-006 | Registrar progresso de um dependente e do próprio dependente com conta | — |
| Capacidade | CAP-SAU-PROGRESSO | progresso | — |
| Requisito | RF-SAU-TREINO-001 | Listar os treinos do membro | — |
| Requisito | RF-SAU-TREINO-002 | Ver treino | — |
| Requisito | RF-SAU-TREINO-003 | Criar treino | — |
| Requisito | RF-SAU-TREINO-004 | Editar treino | — |
| Requisito | RF-SAU-TREINO-005 | Excluir treino | — |
| Requisito | RF-SAU-TREINO-006 | Plano semanal de treinos | — |
| Requisito | RF-SAU-TREINO-007 | Registrar sessão de treino realizada | — |
| Requisito | RF-SAU-TREINO-008 | Gerenciar os treinos de um dependente | — |
| Requisito | RF-SAU-TREINO-009 | Adulto vê e edita os treinos de outro adulto (sem delegação) | — |
| Requisito | RF-SAU-TREINO-010 | Plano de treino por estrutura (ciclo com folgas) | — |
| Requisito | RF-SAU-TREINO-011 | Alvo por série (repetições e carga diferentes em cada série) | — |
| Requisito | RF-SAU-TREINO-012 | Reordenar exercícios do treino | — |
| Requisito | RF-SAU-TREINO-013 | Agrupar exercícios em superset | — |
| Requisito | RF-SAU-TREINO-014 | Trocar um exercício do treino por outro equivalente | — |
| Requisito | RF-SAU-TREINO-015 | Descanso por exercício e duração estimada do treino | — |
| Requisito | RF-SAU-TREINO-016 | Copiar treino ou plano para outro membro da família | — |
| Capacidade | CAP-SAU-TREINO | treinos | — |
| Artefato | ART-EXERCICIOS | Catálogo base de exercícios | — |
| Tela | saude-e-exercicios/BibliotecaExercicios | Biblioteca de exercícios | — |
| Tela | saude-e-exercicios/ExecucaoTreino | Execução guiada do treino | — |
| Tela | saude-e-exercicios/ResumoTreino | Resumo do treino concluído | — |
| Tela | saude-e-exercicios/TreinosPlano | Treinos: plano e dias | — |
| Fluxo | saude-e-exercicios/01-montar-plano | Fluxo 01. Montar o plano de treino | — |
| Fluxo | saude-e-exercicios/02-fazer-treino-guiado | Fluxo 02. Fazer um treino guiado | — |
| Componente | Field | Field | — |
| Componente | MuscleMap | MuscleMap | — |
| Componente | RestTimer | RestTimer | — |
| Componente | SegmentedControl | SegmentedControl (e Tabs) | — |
| Componente | SetRow | SetRow (e SetTable) | — |
| Componente | StatGroup | StatGroup | — |
| Componente | StepProgress | StepProgress | — |

