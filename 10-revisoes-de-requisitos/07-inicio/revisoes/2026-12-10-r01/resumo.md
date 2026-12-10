---
id: REV-INI-2026-12-10-r01
status: registrado
deriva_de: [10-revisoes-de-requisitos/07-inicio/revisoes/2026-12-10-r01/decisoes.json]
afeta: [01-requisitos-funcionais/07-inicio]
atualizado: 2026-12-10
---

# Rodada 2026-12-10-r01 — 07-inicio

Revisor: **Guilherme** · exportado em 2026-12-10T15:54:23.003Z · registrado em 2026-12-10T16:13:38

Resultado: **17 aprovados**, **3 rejeitados (retrabalho)**, 0 sem decisão, de 20 itens.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Pergunta em aberto | INI-P-01 | Quais são os primeiros passos e quando somem? | adicione cadastrar treino também |
| Pergunta em aberto | INI-P-02 | Que avisos que pedem ação o Início mostra, e em que ordem, se houver mais de um? | Faça eles em uma estrutura de "stack" que o usuário possa fazer o dismiss e ver o proximo item, ou ao resolver o proximo item fica visivel |
| Pergunta em aberto | INI-P-03 | A próxima refeição mostra o horário? O cardápio hoje não tem horário de refeição | considere uma janela de horario considerando o horario local do usuario  até 11AM café da manha  até 14PM almoco até 5PM  lanche da tarde  até 10PM jantar  até 10:01 PM até 4PM snack noturno ou lanche(definir melhor termo) |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-INI | 07-inicio | — |
| Capacidade | CAP-INI-PASSOS | primeiros-passos | — |
| Requisito | RF-INI-PASSOS-001 | Sugerir os primeiros passos | — |
| Requisito | RF-INI-PASSOS-002 | Passo feito some da lista | — |
| Requisito | RF-INI-PASSOS-003 | Dispensar os primeiros passos | — |
| Capacidade | CAP-INI-RESUMO | resumo-do-dia | — |
| Requisito | RF-INI-RESUMO-001 | Saudação com o nome e a data | — |
| Requisito | RF-INI-RESUMO-002 | Aviso que pede ação | — |
| Requisito | RF-INI-RESUMO-003 | Próxima refeição da família | — |
| Requisito | RF-INI-RESUMO-004 | Próximo treino de quem está usando | — |
| Requisito | RF-INI-RESUMO-005 | Atalho para o assistente | — |
| Requisito | RF-INI-RESUMO-006 | Sem módulos "em breve" no app | — |
| Requisito | RF-INI-RESUMO-007 | Carregamento, erro e sem conexão | — |
| Requisito | RF-INI-RESUMO-008 | Layout por tamanho de tela | — |
| Pergunta em aberto | INI-P-04 | O Início mostra "Módulos da família" com os módulos futuros "em breve", como no protótipo? | — |
| Pergunta em aberto | INI-P-05 | Sem conexão, o Início mostra o último conteúdo carregado? | Definir ADR para armazenamento e carregamento para a tela de inicio(talvez expandir para toda a app)  A app deve seguir o padrão Offline first para exibiçao de informações do usuário, e seguir o padrão Online first para a execução de açoes, caso o usuário fique offline a experiencia degrade, mas a app continue sendo usável |
| Pergunta em aberto | INI-P-06 | O avatar no topo leva aonde? | — |

