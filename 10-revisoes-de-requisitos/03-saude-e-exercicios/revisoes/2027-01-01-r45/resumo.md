---
id: REV-SAU-2027-01-01-r45
status: registrado
deriva_de: [10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2027-01-01-r45/decisoes.json]
afeta: [01-requisitos-funcionais/03-saude-e-exercicios]
atualizado: 2027-01-01
---

# Rodada 2027-01-01-r45 — 03-saude-e-exercicios

Revisor: **Coordenador do projeto, por delegação do Guilherme** · exportado em 2027-01-01T06:27:34Z · registrado em 2027-01-01T06:27:35

Resultado: **19 aprovados**, **0 rejeitados (retrabalho)**, 0 sem decisão, de 19 itens.

> Aprovado pelo coordenador do projeto em 2027-01-01 06:26 UTC, decisão por decisão, na opção recomendada de cada uma, por delegação do Guilherme (chat do projeto, 03:44 UTC: "Vou ficar AFK, tome as decisões por mim não deixe os PRs pararem" e "Incluído decisões de protótipo e revisão"). Ele decidiu pelo resumo da rodada e pelo começo da página. Os requisitos, as telas, os componentes e os casos de teste desta lista são o texto dessas sete decisões. O Guilherme ainda não viu a rodada: a revisar por ele. O preenchimento deste arquivo é da thread "Fechar a Saúde no Android".

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Pergunta em aberto | SAU-P-52 | "Excluir objetivo" só tem "Arquivar" e "Excluir": quem desiste não tem botão para isso. Pôr "Cancelar"? (DIV-2638) | — |
| Pergunta em aberto | SAU-P-54 | Com o treino em andamento, onde fica o aviso ("Objetivo arquivado.")? No web ele cobre parte do cartão "Continuar" (DIV-2739) | — |
| Pergunta em aberto | SAU-P-55 | Com a letra em 200%, o cartão "Continuar" corta "Exercício 1 de 7" e esconde a contagem do descanso. O que muda? (DIV-2653) | Desde que o cartão ainda possa ser tocado e o leitor de tela diga "Continuar" sem o botão. Conferido no código do Android, do iPhone e na regra do componente. |
| Pergunta em aberto | SAU-P-56 | Durante o treino, com o celular deitado e o teclado aberto, a busca de "Trocar" e de "Adicionar exercício" não mostra nenhum resultado. O que sai? (DIV-2654) | — |
| Pergunta em aberto | SAU-P-57 | No celular deitado mais baixo, com a letra em 200%, o descanso mostra "DESCAN…". O que fazer com o rótulo? (DIV-2731) | Desde que o tempo restante continue visível ou lido pelo leitor de tela. Conferido na regra: o tempo nunca corta. |
| Pergunta em aberto | SAU-P-58 | Sair de "Editar objetivo" com algo mudado descarta tudo sem perguntar. Perguntar antes? | — |
| Requisito | RF-SAU-EXECUCAO-005 | Navegar, trocar, adicionar e pular exercícios durante a sessão | — |
| Requisito | RF-SAU-EXECUCAO-015 | Treino em andamento à vista nas telas principais | — |
| Capacidade | CAP-SAU-EXECUCAO | execucao-de-treino | — |
| Requisito | RF-SAU-OBJETIVO-004 | Editar objetivo | — |
| Requisito | RF-SAU-OBJETIVO-006 | Excluir objetivo | — |
| Capacidade | CAP-SAU-OBJETIVO | objetivos | — |
| Casos de teste | RF-SAU-EXECUCAO-005 · casos de teste | Navegar, trocar, adicionar e pular exercícios durante a sessão | — |
| Casos de teste | RF-SAU-EXECUCAO-015 · casos de teste | Treino em andamento à vista nas telas principais | — |
| Casos de teste | RF-SAU-OBJETIVO-004 · casos de teste | Editar objetivo | — |
| Tela | saude-e-exercicios/ExecucaoTreino | Execução guiada do treino | — |
| Tela | saude-e-exercicios/Objetivos | Objetivos | — |
| Componente | RestTimer | RestTimer | — |
| Componente | SessionBar | SessionBar | — |

**Confirmação do responsável:** o Guilherme aprovou a rodada em 2027-01-01, 12:09 UTC ("Aprovados", no chat do projeto), em resposta ao resumo das rodadas decididas por delegação.
