---
id: REV-SAU-2026-12-16-r23
status: registrado
deriva_de: [10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-16-r23/decisoes.json]
afeta: [01-requisitos-funcionais/03-saude-e-exercicios]
atualizado: 2026-12-16
---

# Rodada 2026-12-16-r23 — 03-saude-e-exercicios

Revisor: **Guilherme** · exportado em 2026-12-16T21:59:41Z · registrado em 2026-12-16T17:00:22

Resultado: **31 aprovados**, **0 rejeitados (retrabalho)**, 6 sem decisão, de 37 itens.

> Aprovado por mensagem na thread do projeto em 2026-12-16 21:59 UTC ("r23 aprovado"), com as recomendações das perguntas SAU-P-26 a SAU-P-29. Os 6 itens da r22 ficaram pendentes aqui, como avisado na mensagem da rodada.

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Pergunta em aberto | SAU-P-26 | Com que conta o app indica aumentar, manter ou diminuir a carga? | — |
| Pergunta em aberto | SAU-P-27 | O tempo em pausa conta na duração do treino, e registrar uma série retoma sozinho? | — |
| Pergunta em aberto | SAU-P-28 | Ao registrar a última série do treino, o app vai sozinho para o resumo? | — |
| Pergunta em aberto | SAU-P-29 | No iPhone em modo silencioso e com o app em segundo plano, o que avisa o fim do descanso? O iOS cala o som das notificações nesse modo | — |
| Requisito | RF-SAU-EXECUCAO-001 | Iniciar sessão guiada | — |
| Requisito | RF-SAU-EXECUCAO-002 | Registrar série | — |
| Requisito | RF-SAU-EXECUCAO-003 | Ajustar séries durante a sessão | — |
| Requisito | RF-SAU-EXECUCAO-004 | Timer de descanso | — |
| Requisito | RF-SAU-EXECUCAO-005 | Navegar, trocar, adicionar e pular exercícios durante a sessão | — |
| Requisito | RF-SAU-EXECUCAO-007 | Resumo do treino concluído | — |
| Requisito | RF-SAU-EXECUCAO-008 | Salvar ou descartar a sessão e atualizar o treino | — |
| Requisito | RF-SAU-EXECUCAO-011 | Pausar e retomar o treino | — |
| Requisito | RF-SAU-EXECUCAO-012 | Indicação de aumentar, manter ou diminuir a carga | — |
| Capacidade | CAP-SAU-EXECUCAO | execucao-de-treino | — |
| Artefato | ART-TEXTOS | Catálogo de textos dos apps | — |
| Casos de teste | RF-SAU-EXECUCAO-001 · casos de teste | Iniciar sessão guiada | — |
| Casos de teste | RF-SAU-EXECUCAO-002 · casos de teste | Registrar série | — |
| Casos de teste | RF-SAU-EXECUCAO-004 · casos de teste | Timer de descanso | — |
| Casos de teste | RF-SAU-EXECUCAO-005 · casos de teste | Navegar, trocar, adicionar e pular exercícios durante a sessão | — |
| Casos de teste | RF-SAU-EXECUCAO-007 · casos de teste | Resumo do treino concluído | — |
| Casos de teste | RF-SAU-EXECUCAO-008 · casos de teste | Salvar ou descartar a sessão e atualizar o treino | — |
| Casos de teste | RF-SAU-EXECUCAO-011 · casos de teste | Pausar e retomar o treino | — |
| Casos de teste | RF-SAU-EXECUCAO-012 · casos de teste | Indicação de aumentar, manter ou diminuir a carga | — |
| Tela | saude-e-exercicios/BibliotecaExercicios | Biblioteca de exercícios | — |
| Tela | saude-e-exercicios/ExecucaoTreino | Execução guiada do treino | — |
| Tela | saude-e-exercicios/ResumoTreino | Resumo do treino concluído | — |
| Fluxo | saude-e-exercicios/02-fazer-treino-guiado | Fluxo 02. Fazer um treino guiado | — |
| Componente | RestTimer | RestTimer | — |
| Componente | SetRow | SetRow (e SetTable) | — |
| Componente | StepProgress | StepProgress | — |
| ADR | ADR-0039 | Execução em segundo plano nos apps mobile: Live Activity no iOS, worker em primeiro plano com notificação fixa no Android | — |

## Pendentes com comentário

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Requisito | RF-SAU-EXERCICIO-001 | Buscar e filtrar exercícios da biblioteca | Item da r22: a decisão é registrada pela thread do PR 244. |
| Capacidade | CAP-SAU-EXERCICIO | exercicios | Item da r22: a decisão é registrada pela thread do PR 244. |
| Requisito | RF-SAU-TREINO-014 | Trocar um exercício do treino por outro equivalente | Item da r22: a decisão é registrada pela thread do PR 244. |
| Capacidade | CAP-SAU-TREINO | treinos | Item da r22: a decisão é registrada pela thread do PR 244. |
| Casos de teste | RF-SAU-EXERCICIO-001 · casos de teste | Buscar e filtrar exercícios da biblioteca | Item da r22: a decisão é registrada pela thread do PR 244. |
| Tela | saude-e-exercicios/TreinosPlano | Treinos: plano e dias | Item da r22: a decisão é registrada pela thread do PR 244. |

