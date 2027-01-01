---
status: ativo
data: 2027-01-01
resumo: "Repetição mensal de tarefas, modelos e eventos no serviço e no web, pela semana ou pelo número do dia; a rodada r09 foi aprovada (PR 1138)"
pedido: 98-prompt/2027-01-01-repeticao-mensal-tarefas.md
---

# 2027-01-01: repetição mensal de Tarefas e calendário

- O Guilherme aprovou a r09 no chat do projeto, às 00:57 UTC. Registrados só os 13 itens pendentes dela.
- Serviço, contratos e web: RF-TAR-CHORE-001 (C07, C08), RF-TAR-MODELO-003 (C03) e RF-TAR-CALENDARIO-002 (C06).
- Vai junto o código da TAR-P-25 (excluir todas as partes) e da TAR-P-26 (modelo sem fim), aprovadas na r08. O texto delas nas RNs vem na r10.
- DIV-1263: o protótipo FormularioEvento escrevia o dia da semana numa data distante, e a data quebrava em três linhas no celular. O DatePicker aprovado decide.
- RF-TAR-CHORE-003 não tinha teste no web; agora tem os quatro cenários.
- Falta: a r10 (TAR-P-25, -26 e -28 nas RNs e os textos que faltam), e o teste do revezamento com quem ainda não entrou e o da contagem de `EventFailed`, pedidos na revisão do PR 1137. Android e iPhone vêm depois das filas de Saúde e Alimentação.
