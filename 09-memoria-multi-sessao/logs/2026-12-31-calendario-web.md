---
status: ativo
data: 2026-12-31
resumo: "Calendário da família no web (RF-TAR-CALENDARIO-001 a 007, RF-TAR-AGENDA-001 a 006 e RF-TAR-LEMBRETE-005), em três PRs empilhados que entram juntos, com as capturas das quatro telas"
pedido: 98-prompt/2026-12-31-finalizar-tarefas.md
---

# 2026-12-31: calendário no web

- Parte 1: mês, semana e agenda, detalhe, formulário, busca, filtro e camadas dos outros módulos. Traz o pacote e a suíte `web-app/calendar`, e com isso termina a `DEC-1258`.
- Parte 2: agendas conectadas, por link e do Google.
- Parte 3: a escolha dos lembretes, com "Lembretes" também no menu de Tarefas. Termina a exceção da `DEC-1264`. O texto `reminders.privacy` entra pela `DEC-1265`, decisão do coordenador, a revisar pelo Guilherme.
- As três entram juntas: só com a parte 2 as telas da parte 1 ficam iguais aos protótipos (menu, "Conectar uma agenda" e o detalhe do evento de fora).
- "Lembretes" aberto a partir de Tarefas mantém "Tarefas" marcado na navegação, e "Calendário" continua abrindo onde estava (`?from=tasks`).
- `comparar-design.cjs`: a captura com `movimento_reduzido` passa a comparar com o protótipo também parado; antes o brilho do esqueleto parava em pontos diferentes.
- Da revisão dos PRs 1130 e 1131: o evento aberto depois das 23h mudava de dia, a última vez de uma repetição não podia ser editada, a busca perdia letras (também a de tarefas, `DIV-1260`), e a agenda reconectada seguia com o aviso por até 45 s. Tudo corrigido, com testes.

## O que falta

- Texto para quando o serviço recusa um evento longo demais (`event-too-long`) ou com exceções demais (`too-many-exceptions`): hoje a pessoa lê o erro de conexão. Próxima rodada do 08.
- Repetição mensal pelo dia da semana (TAR-P-27) no formulário do evento, depois da rodada r09.
- "Para todos os adultos" na linha do lembrete de uma tarefa livre (`RN-TAR-LEMBRETE-006`): o texto ainda não está no catálogo; vai na próxima rodada do 08. Hoje o formulário já diz isso na explicação de "Livre".
