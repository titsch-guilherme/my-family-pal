---
id: TELA-SAU-PROGRESSO
status: aprovado
modulo: saude-e-exercicios
componentes: [Button, IconButton, Banner, Avatar, Chip, Card, Field, ListItem, ProgressBar, SegmentedControl, StatGroup, TopBar, TabBar, NavigationRail, ActionDock, Sheet, Snackbar, ProgressChart]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-10
---

# Progresso e medidas

Protótipo: [`Progresso.dc.html`](Progresso.dc.html) (abrir por um servidor local, ver [como abrir](../../../saude-e-exercicios.md#como-abrir)). **Aprovado** (2026-12-10). Ajustado na rodada r07 do módulo 03 (2026-12-12, DEC-025): estado `umRegistro`, com um ponto no gráfico e "Registre mais valores para ver a evolução"; aguarda reaprovação nessa rodada. Ajustado de novo na rodada r09 (2026-12-12): "Salvar registro" na folha de registrar (RF-SAU-PROGRESSO-001), Snackbar "Registro salvo. Faltam 2,9 kg para o alvo.", Prazo com os dias que faltam (RF-SAU-OBJETIVO-003), campo Nota também na folha com erro, botão Fechar nas folhas, "Criar objetivo de cintura" (RF-SAU-PROGRESSO-005), datas até 8 dez (avaliação e registros de 8 dez), cintura sem objetivo em `medidas` (o objetivo nasce em Objetivos), período e registro de 8 nov no objetivo do Theo, botão "Mais ações" e o estado `acoesDependente` (RF-SAU-OBJETIVO-007), e o Theo com conta vê só o próprio chip; aguarda reaprovação nessa rodada. Ajustado na rodada r11 do módulo 03 (2026-12-12, DIV-037 em diante): em `medidas`, a Cintura mostra "objetivo: reduzir a cintura para 86 cm", como o Peso (o objetivo está ativo em Objetivos; `semObjetivo` continua sendo o momento antes de criá-lo); "Mais ações" também em `registrado`, `tabela` e `umRegistro`; `registrado` mostra os 4 registros mais recentes mais a partida e "Ver os 11 registros", como `objetivo` (e `foco`, "Ver os 10 registros"); em `erro`, o campo Data fica com a borda de erro e a mensagem dentro do campo, como o Peso; gaveta (`large`) com as seções Treinos · Objetivos · Medidas abaixo de Saúde (RF-APP-NAV-007); véu das folhas sobre a TopBar (Sheet); aguarda reaprovação nessa rodada. Ajustado na rodada r12 do módulo 03 (2026-12-12, DIV-066 em diante): as datas (`registrar`, `erro`, `registro`, `partida`) usam o campo do DatePicker ("Hoje · 8 dez 2026", "11 dez 2026", "1 dez 2026", "6 out 2026"), não o `input type=date` do navegador; ícones de `acoesDependente` na caixa de 44 px do ListItem; aguarda reaprovação nessa rodada.

| | |
|---|---|
| Estados (`?state=`) | `medidas`, `objetivo`, `foco`, `tabela`, `umRegistro`, `registrar`, `registrado`, `erro`, `registro`, `partida`, `excluir`, `semObjetivo`, `dependente`, `dependenteConta`, `acoesDependente` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna no celular; a partir de `expanded`, gráfico e lista de registros lado a lado; o gráfico ocupa a largura disponível e mantém até 4 datas no eixo |
| Requisitos | RF-SAU-OBJETIVO-003, -007; RF-SAU-PROGRESSO-001, -002, -003, -004, -005, -006; RF-SAU-PROGRESSO-009 (peso e medidas na unidade do usuário); RF-APP-NAV-007 (seções na gaveta) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [StatGroup](../../../../design-system/componentes/3-aprovado/StatGroup/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [ProgressChart](../../../../design-system/componentes/3-aprovado/ProgressChart/README.md) |

"Medidas" lista as medidas registradas da pessoa, com o último valor e a data. Ao abrir uma medida ligada a objetivo, o StatGroup mostra partida, atual e alvo, e o [ProgressChart](../../../../design-system/componentes/3-aprovado/ProgressChart/README.md) mostra a linha do tempo com o alvo tracejado e rótulo direto; o foco (toque ou ponteiro) abre a dica com valor e data, e "Ver como tabela" é a alternativa acessível. Registrar abre um Sheet com valor, unidade da preferência da pessoa (`SAU-P-09`) e data; vários registros no mesmo dia são permitidos, e o valor atual é o de data mais recente (`SAU-P-08`). Medida sem objetivo é permitida e vira só histórico, com o convite opcional para criar um objetivo (`SAU-P-07`). Editar e excluir registro ficam no detalhe; o registro de partida de um objetivo pode ser corrigido, mas só sai com o objetivo. No dependente, o responsável registra e vê; o dependente com conta vinculada vê os próprios registros.

Visão do módulo, rastreabilidade e decisões aplicadas: [`saude-e-exercicios.md`](../../../saude-e-exercicios.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (o ProgressChart está em `2-em-revisao`, na mesma rodada).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As perguntas que a tela desenha já foram decididas (`SAU-P-07`, `SAU-P-08`, `SAU-P-09`); o selo "Decidido" da barra do protótipo cita cada uma.
